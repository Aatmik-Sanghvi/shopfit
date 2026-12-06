const API_URL="YOUR_WORKER_URL";

    async function generate(){
        const prompt=document.getElementById("prompt").value.trim();
        const key=document.getElementById("apikey").value.trim();
        const gallery=document.getElementById("gallery");

        if(!prompt||!key)return alert("Enter prompt and API key");

        const loader=document.createElement("div");
        loader.className="loader";
        loader.innerText="Generating image...";
        gallery.prepend(loader);

        try{

    const res=await fetch(API_URL,{
            method:"POST",
        headers:{
            "Content-Type":"application/json",
        "Authorization":"Bearer "+key
    },
        body:JSON.stringify({prompt})
    });

        if(!res.ok) throw new Error("API Error");

        const blob=await res.blob();
        const url=URL.createObjectURL(blob);

        const card=document.createElement("div");
        card.className="card";

        card.innerHTML=`
        <img src="${url}">
            <p>${prompt}</p>
            <a href="${url}" download="ai-image.jpg">Download</a>
            `;

            gallery.prepend(card);

    }catch(err){
                alert(err.message);
    }

            loader.remove();
            document.getElementById("prompt").value="";

    }