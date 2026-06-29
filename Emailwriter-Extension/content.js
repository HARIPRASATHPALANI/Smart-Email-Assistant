// // console.log("Email extension write-content loading");

// // function injectButton(){
// //     l

// // }

// // const observer= new  MutationObserver((mutations)=>{
// //     for(const mutation of mutations){
// //         const addedNodes=Array.from(mutation.addedNodes); //convert into array 
// //         const hasComposeElements = addedNodes.some (node=>
// //             node.nodeType === Node.ELEMENT_NODE &&
// //             ( node.matches('.Am.Al.editable, [role="textbox"][g_editable="true"]') ||
// //                 node.querySelector('.Am.Al.editable, [role="textbox"][g_editable="true"]'))
// //         );
// //         if(hasComposeElements){
// //             console.log("Compose window Detected");
// //             setTimeout(injectButton,500);
            
// //         }
// //     }

// // });

// // observer.observe( document.body,{
// //     childList:true,
// //     subtree:true

// // })

// console.log("Email extension write-content loading");
// function createAIButton(){}
// function findComposeToolbar(){

// }

// function injectButton() {
//     console.log("Inject Button Called");
//     const existingButton = document.querySelector('.ai-reply-button');
//     if(existingButton) existingButton.remove();
//     const toolbar=findComposeToolbar();
//     if(!toolbar){
//         console.log("Toolbar not found");
//         return;   
//     }
//      console.log("Toolbar found, creating AI button");
//     const button = createAIButton()
//     button.classList.add('ai-reply-button');
//     button.addEvenListener('click',async()=>{});
//     toolbar.insertBefore(button,toolbar.firstChild);
// }


// const observer = new MutationObserver(() => {

//     const compose = document.querySelector(
//         '.Am.Al.editable,[role="textbox"][g_editable="true"]'
//     );

//     if (compose) {
//         console.log("Compose window detected");
//         injectButton();
//     }
// });

// observer.observe(document.body, {
//     childList: true,
//     subtree: true
// });

console.log("Email extension write-content loading");

function createToneSelector() {

    const select = document.createElement("select");

    select.className = "tone-selector";

    ["Professional","Casual","Friendly"].forEach(tone => {

        const option = document.createElement("option");

        option.value = tone.toLowerCase();

        option.textContent = tone;

        select.appendChild(option);

    });

    select.style.marginRight = "10px";
    select.style.borderRadius = "8px";
    select.style.padding = "6px";

    return select;

}

// -------------------------
// Create AI Reply Button
// -------------------------
function createAIButton() {
    const button = document.createElement("button");

    button.textContent = "AI Reply";
    button.type = "button";

    button.style.background = "#1a73e8";
    button.style.color = "#fff";
    button.style.border = "none";
    button.style.borderRadius = "18px";
    button.style.padding = "8px 16px";
    button.style.marginRight = "8px";
    button.style.cursor = "pointer";
    button.style.fontSize = "13px";
    button.style.fontWeight = "bold";

    return button;
}

// -------------------------
// Find Gmail Toolbar
// -------------------------
function findComposeToolbar() {

    const sendButton = document.querySelector(
        'div[role="button"][aria-label^="Send"]'
    );

    if (!sendButton) {
        return null;
    }

    return sendButton.parentElement;
}

// -------------------------
// Inject Button
// -------------------------
function injectButton() {

    console.log("Inject Button Called");

    if (document.querySelector(".ai-reply-button")) {
        return;
    }

    const toolbar = findComposeToolbar();

    if (!toolbar) {
        console.log("Toolbar not found");
        return;
    }

    console.log("Toolbar Found");

    const button = createAIButton();
    const toneSelector = createToneSelector();

    button.classList.add("ai-reply-button");
    toolbar.insertBefore(toneSelector, toolbar.firstChild);
     toolbar.insertBefore(button, toolbar.firstChild);

    button.addEventListener("click", async () => {

        try {

            button.disabled = true;
            button.textContent = "Generating...";

            const composeBox = document.querySelector(
                '[role="textbox"][g_editable="true"]'
            );

            if (!composeBox) {
                alert("Compose box not found");
                return;
            }

            const emailcontent = composeBox.innerText;

            console.log(emailcontent);

            const response = await fetch(
                "http://localhost:8080/api/email/generate",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        emailcontent: emailcontent,
                        tone: toneSelector.value
                    })
                }
            );

            if (!response.ok) {
                throw new Error("Failed to call API");
            }

            const generatedReply = await response.text();

            composeBox.focus();

            composeBox.innerText = generatedReply;

            composeBox.dispatchEvent(
                new InputEvent("input", {
                    bubbles: true
                })
            );

        } catch (error) {

            console.error(error);

            alert("Error : " + error.message);

        } finally {

            button.disabled = false;
            button.textContent = "AI Reply";

        }

    });

    toolbar.insertBefore(button, toolbar.firstChild);

}

// -------------------------
// Observe Gmail
// -------------------------
const observer = new MutationObserver(() => {

    const compose = document.querySelector(
        '[role="textbox"][g_editable="true"]'
    );

    if (compose) {

        injectButton();

    }

});

observer.observe(document.body, {
    childList: true,
    subtree: true
});