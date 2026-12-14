import selectTab from "./tools.js";
import ClientTab from "./client-tab.js";
import * as CONST from "./constants.js";

//=== Bind Events ===

// On tab select, call tab function
document.querySelector('#myTab').addEventListener('shown.bs.tab', async (event) => {

    // event.target is the newly activated tab element
    // event.relatedTarget is the previous active tab element
    // console.log('Active tab target:', event.target.getAttribute('data-bs-target'));

    const tabActions = {
        'home-tab': homeTab,
        'client-tab': clientTab,
        'profile-tab': profileTab
    };

    const activeTabName = event.target.id;
    await tabActions[activeTabName]();

});

// On page load, call active tab function
document.addEventListener('DOMContentLoaded', () => {

    // Find the active tab link inside #myTab
    const activeTabEl = document.querySelector('#myTab button.active');

    if (activeTabEl) {
        // Create a native Bootstrap-compatible custom event
        const event = new CustomEvent('shown.bs.tab', 
            {
            bubbles: true, // Allows #myTab to hear it
            cancelable: true
            }
        );

        // Define the event target so your listener knows which tab triggered it
        Object.defineProperty(event, 'target', { value: activeTabEl, enumerable: true });

        // Fire the event directly from the active button
        activeTabEl.dispatchEvent(event);
    }
});


// Liaisn de l'événement associé à la soumission du formulaire ce connexion
const loginForm = document.querySelector('#profile #login-form');
loginForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const formData = new FormData(loginForm);

    const globalMessage = document.querySelector('#profile #global-message');

    const email = formData.get('email').trim();
    const password = formData.get('password');

    // Validation
    if(!email || !password){
        globalMessage.textContent = 'required !!!!';
        return;
    }

    try {

        const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.login.route, {
            method: CONST.ROUTE.login.method,
            headers: {
                [CONST.HEADER.contentType]: CONST.CONTENT_TYPE.applicationJson
            },
            credentials: 'include',
            body: JSON.stringify({ email, password })
        });

        switch(response.status){

            case CONST.HTTP_STATUS.NoContent:

                loginForm.reset();
                globalMessage.textContent = '';
                selectTab('#home-tab');
    
                break;

            case 401:

                globalMessage.textContent = 'Invalid email or password';

                break;

            default:

                globalMessage.textContent = CONST.TEXT.errorOccurred;

                break;
        }

    } catch(error) {

        globalMessage.textContent = CONST.TEXT.errorOccurred;
        console.log(error.message);

    }

});


const logoutButton = document.querySelector('#profile #logout-button');
logoutButton.addEventListener('click', async (event) => {

    event.preventDefault();

    const globalMessage = document.querySelector('#profile #global-message');

    try {

        const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.logout.route, {
            method: CONST.ROUTE.logout.method,
            credentials: 'include'
        });

        switch(response.status){

            case CONST.HTTP_STATUS.NoContent:

                loginForm.reset();
                document.querySelector(ClientTab.listContainerId).replaceChildren();
                globalMessage.textContent = 'You are now disconnected';

                break;

            default:

            globalMessage.textContent = response.status + ' : ' + await response.text();

                break;
        }

    } catch(error) {

        globalMessage.textContent = error.message;
        console.log(error);

    }

});


//=== Tab on load functions ===

async function homeTab(){

    console.log('homeTab');
    const tab = document.querySelector('#home');

    // empty tab
    tab.replaceChildren();

    const p = document.createElement('p');
    p.textContent = 'dashboard loaded';
    tab.appendChild(p);

}

async function clientTab(){

    console.log('clientTab');
    await ClientTab.loadList();    

}

async function profileTab(){
    console.log('profileTab');
    loginForm.reset();
    document.querySelector('#profile #global-message').textContent = '';
}

ClientTab.createClientSubmitBindEvent();