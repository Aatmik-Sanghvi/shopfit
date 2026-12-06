import { useEffect, useRef, useState, type DragEvent } from 'react';
import { Check, ImagePlus, Loader2, RefreshCw, Upload, UserRound } from 'lucide-react';
import Modal from '@/components/Modal';
import { CATEGORY_LABEL } from '@/lib/catalog';
import { getSupabase } from '@/lib/supabase';
import type { Product } from '@/types';

interface TryOnModalProps {
  title: string;
  items: Product[];
  onClose: () => void;
}

const SAMPLE_MODEL_URL =
  'https://images.pexels.com/photos/7324664/pexels-photo-7324664.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 512;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

async function prepareReferenceImage(blob: Blob, maxDimension = MAX_IMAGE_DIMENSION): Promise<string> {
  const image = await createImageBitmap(blob);
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not prepare this photo.');

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  const compressed = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Your photo could not be prepared.'))),
      'image/jpeg',
      0.82,
    );
  });
  const bytes = new Uint8Array(await compressed.arrayBuffer());
  let binary = '';
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function decodeImage(base64: string): Blob {
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new Blob([bytes], { type: 'image/jpeg' });
}

export default function TryOnModal({ title, items, onClose }: TryOnModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<Blob | null>(null);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [useSample, setUseSample] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(items[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!generatedImage) {
      setGeneratedUrl(null);
      return;
    }
    const url = URL.createObjectURL(generatedImage);
    setGeneratedUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [generatedImage]);

  const photoSrc = generatedUrl ?? previewUrl ?? (useSample ? SAMPLE_MODEL_URL : null);

  const acceptFile = (candidate: File | undefined) => {
    if (!candidate) return;
    if (!ALLOWED_IMAGE_TYPES.has(candidate.type) || candidate.size > MAX_FILE_BYTES) {
      setError('Please choose a JPG, PNG or WebP photo under 10 MB.');
      return;
    }
    setError(null);
    setUseSample(false);
    setGeneratedImage(null);
    setFile(candidate);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    acceptFile(event.dataTransfer.files[0]);
  };

  const resetPhoto = () => {
    setFile(null);
    setGeneratedImage(null);
    setUseSample(false);
    setError(null);
  };

  const generateTryOn = async () => {
    const product = items.find((item) => item.id === selectedProductId);
    if (!product) {
      setError('Select an item to try on.');
      return;
    }
    if (!file && !useSample) {
      setError('Choose a photo or select the sample model first.');
      return;
    }

    setError(null);
    setGenerating(true);
    try {
      let referenceBlob: Blob;
      if (file) {
        referenceBlob = file;
      } else {
        const response = await fetch(SAMPLE_MODEL_URL);
        if (!response.ok) throw new Error('The sample photo could not be loaded. Please upload your own photo.');
        referenceBlob = await response.blob();
      }

      const image = await prepareReferenceImage(referenceBlob);
      let productImage: string | undefined;
      try {
        const productResponse = await fetch(product.imageUrl);
        if (productResponse.ok) {
          productImage = await prepareReferenceImage(await productResponse.blob(), 512);
        }
      } catch {
        // Proceed with prompt-only product guidance if the product image cannot be fetched.
      }

      const prompt = [
        'Edit image 0 to put the exact item from image 1 on the person in image 0.',
        'Preserve the exact same person, face, skin tone, hairstyle, body proportions, pose, camera framing, background and lighting from image 0 without changing their identity.',
        productImage
          ? `Only replace or add the ${CATEGORY_LABEL[product.category]} so they are wearing the exact ${product.name} (${product.colorName}) shown in image 1.`
          : `Only change the ${CATEGORY_LABEL[product.category]} to ${product.name} (${product.colorName}).`,
        `Product details: ${product.description}`,
        'Keep the rest of image 0 unchanged, make the item fit naturally, and do not add text, watermarks, or extra people.',
      ].join(' ');

      const { data, error: invocationError } = await getSupabase().functions.invoke<{ image: string }>('try-on', {
        body: { prompt, image, ...(productImage ? { productImage } : {}) },
      });
      if (invocationError) {
        let message = invocationError.message;
        if (invocationError.context instanceof Response) {
          try {
            const errorBody: unknown = await invocationError.context.clone().json();
            if (
              typeof errorBody === 'object' &&
              errorBody !== null &&
              'error' in errorBody &&
              typeof errorBody.error === 'string'
            ) {
              const details =
                'details' in errorBody && typeof errorBody.details === 'string' ? `: ${errorBody.details}` : '';
              message = `${errorBody.error}${details}`;
            }
          } catch {
            // Use the invocation message if the response is not JSON.
          }
        }
        throw new Error(message);
      }
      if (!data || typeof data.image !== 'string' || !data.image) {
        throw new Error('The image service returned an invalid response.');
      }

      setGeneratedImage(decodeImage(data.image));
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : 'Try-on generation failed. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={`Try on: ${title}`}>
      <div className="grid gap-8 p-6 md:grid-cols-[1fr_260px] md:p-8">
        <div>
          {photoSrc ? (
            <div className="mx-auto w-full max-w-sm">
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone-100 shadow-md">
                <img
                  src={photoSrc}
                  alt={generatedUrl ? 'AI-generated virtual try-on result' : 'Your photo for the try-on preview'}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="mt-4 flex flex-col gap-3">
                <p className="text-xs leading-relaxed text-stone-500">
                  Your photo is sent securely to the try-on service to generate this AI visualization. Results may not
                  accurately represent fit, color, or appearance.
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={generateTryOn}
                    disabled={generating}
                    className="btn-primary flex-1 disabled:cursor-wait disabled:opacity-70"
                  >
                    {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                    {generating ? 'Generating...' : generatedUrl ? 'Generate again' : 'Generate try-on'}
                  </button>
                  <button
                    type="button"
                    onClick={resetPhoto}
                    disabled={generating}
                    className="btn-secondary shrink-0 !px-4 disabled:opacity-60"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Change photo
                  </button>
                </div>
                {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
              </div>
            </div>
          ) : (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`mx-auto flex aspect-[3/4] w-full max-w-sm flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition duration-200 ${
                dragging ? 'border-forest-600 bg-forest-50' : 'border-stone-300 bg-white'
              }`}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-100 text-forest-800">
                <ImagePlus className="h-6 w-6" />
              </span>
              <p className="mt-5 font-display text-xl text-stone-900">Add a full-length photo</p>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Choose a front-facing photo. It will be sent to the image service only when you generate a try-on.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => inputRef.current?.click()} className="btn-primary">
                  <Upload className="h-4 w-4" />
                  Choose photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setFile(null);
                    setGeneratedImage(null);
                    setUseSample(true);
                  }}
                  className="btn-secondary"
                >
                  <UserRound className="h-4 w-4" />
                  Sample model
                </button>
              </div>
              {error && <p className="mt-4 text-xs text-red-600" role="alert">{error}</p>}
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              acceptFile(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </div>

        <aside>
          <p className="text-xs font-medium uppercase tracking-wider text-forest-700">Pieces in this look</p>
          <ul className="mt-4 space-y-2">
            {items.map((item) => {
              const isSelected = selectedProductId === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(item.id);
                      setGeneratedImage(null);
                    }}
                    aria-pressed={isSelected}
                    className="flex w-full items-center gap-3 rounded-xl border border-stone-200 bg-white p-2.5 text-left transition duration-200 hover:border-stone-300"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition duration-200 ${
                        isSelected ? 'border-forest-700 bg-forest-700 text-white' : 'border-stone-300 bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span
                      className="h-8 w-8 shrink-0 rounded-full ring-1 ring-stone-300"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-stone-900">{item.name}</span>
                      <span className="block text-xs text-stone-500">
                        {CATEGORY_LABEL[item.category]}
                        {isSelected && ' · selected'}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-stone-500">
            Select one item, upload a well-lit, front-facing full-length photo, then generate a virtual try-on. The
            result is an AI visualization, not a guarantee of fit or appearance.
          </p>
        </aside>
      </div>
    </Modal>
  );
}
