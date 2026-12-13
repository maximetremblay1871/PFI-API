import { API_DOMAIN, ROUTE } from './constants.js';
import * as CONST from './constants.js'

const ClientTab = {

    // Identifiants des éléments HTML du panneau
    createFormId : '#client #client-form',
    listContainerId : '#client #client-list',
    globalMessageId : '#client #global-message',
    timerId : undefined,

    myList : async () => {

        const tabContent = document.querySelector(ClientTab.listContainerId);
        tabContent.replaceChildren();

        try{

            const response = await fetch(API_DOMAIN + ROUTE.clients, {
                credentials: 'include'
            });
            // console.log(response);

            if (!response.ok) {

                throw new Error(`Statut de réponse : ${response.status}`);

            }

            const data = await response.json();
            // console.log(data);

            if (!data) return;

            data.forEach(client => {

                const p = document.createElement('p');
                p.textContent = client.id + ', ' + client.companyName + ', ' + client.picture + ', ' + client.courriel;

                // Ajout d'un bouton supprimer
                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Delete';
                deleteButton.classList.add('btn', 'btn-danger', 'mx-2');
                deleteButton.addEventListener('click', () => { console.log('Delete: ' + client.id) } );
                p.appendChild(deleteButton);

                tabContent.appendChild(p);     

            });

        } catch (error) {

            // pour le moment on ne va qu'afficher l'erreur
            console.log(error.message);
        }

    },

    loadList : async () => {

        const tabContent = document.querySelector(ClientTab.listContainerId);
        tabContent.replaceChildren();

        try{

            const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.clients,
                {
                    credentials: 'include'
                }
            );

            if (!response.ok) {

                throw new Error(`Statut de réponse : ${response.status}`);

            }

            const data = await response.json();

            if (!data) return;

            // À partir d'ici l'affichage change comparé à myList()

            data.forEach(client => {

                const form = document.createElement('form');
                form.classList.add('d-inline-block', 'm-2');

                const thumb = document.createElement('img');
                thumb.name = 'thumb';
                thumb.classList.add('mx-2');
                thumb.src = CONST.API_CDN + client.picture;

                const inputId = document.createElement('input');
                inputId.name = CONST.CLIENT.id;
                inputId.type = 'text';
                inputId.value = client.id;
                inputId.classList.add('mx-2', 'text-center');
                inputId.setAttribute('disabled', true);
                inputId.setAttribute('style', "max-width: 50px");

                const inputCompanyName = document.createElement('input');
                inputCompanyName.type = 'text';
                inputCompanyName.name = CONST.CLIENT.companyName;
                inputCompanyName.value = client.companyName;
                inputCompanyName.dataset.companyName = client.companyName;
                inputCompanyName.placeholder = 'Company name';
                inputCompanyName.classList.add('mx-2');

                const inputPicture = document.createElement('input');
                inputPicture.type = 'file';
                inputPicture.name = CONST.CLIENT.picture;
                inputPicture.title = client.picture;
                inputPicture.dataset.picture = client.picture;
                inputPicture.classList.add('mx-2');

                const inputCourriel = document.createElement('input');
                inputCourriel.type = 'email';
                inputCourriel.name = CONST.CLIENT.courriel;
                inputCourriel.placeholder = 'Email';
                inputCourriel.value = client.courriel;
                inputCourriel.dataset.courriel = client.courriel;
                inputCourriel.classList.add('mx-2');

                const inputRole = document.createElement('input');
                inputRole.type = 'text';
                inputRole.name = CONST.CLIENT.role;
                inputRole.value = client.role == 0 ? 'Admin' : 'Client';
                inputRole.classList.add('mx-2', 'text-center');
                inputRole.setAttribute('disabled', true);
                inputRole.setAttribute('style', "max-width: 75px");

                const inputRevoked = document.createElement('select');
                inputRevoked.name = CONST.CLIENT.revoked;
                inputRevoked.classList.add('mx-2');

                const activeOption = document.createElement('option');
                activeOption.value = '0';
                activeOption.textContent = 'Active';

                const revokedOption = document.createElement('option');
                revokedOption.value = '1';
                revokedOption.textContent = 'Revoked';

                inputRevoked.appendChild(activeOption);
                inputRevoked.appendChild(revokedOption);

                inputRevoked.value = client.revoked;
                inputRevoked.dataset.revoked = client.revoked;

                const saveButton = document.createElement('button');
                saveButton.type = 'submit';
                saveButton.textContent = 'Save';
                saveButton.classList.add('btn', 'btn-primary', 'mx-2');
                saveButton.addEventListener('click', async (event) => { await ClientTab.saveClient(event, client.id) } );

                const resetButton = document.createElement('button');
                resetButton.textContent = 'Reset';
                resetButton.classList.add('btn', 'btn-warning', 'mx-2');
                resetButton.addEventListener('click', async (event) => { await ClientTab.resetClient(event) } );

                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Delete';
                deleteButton.classList.add('btn', 'btn-danger', 'mx-2');
                deleteButton.addEventListener('click', async (event) => { await ClientTab.deleteClient(event, client.id) } );

                const keyButton = document.createElement('button');
                keyButton.type = 'button';
                keyButton.textContent = 'Generate API Key';
                keyButton.classList.add('btn', 'btn-secondary', 'mx-2');
                keyButton.addEventListener('click', async (event) => { await ClientTab.generateClientKey(event, client.id) } );

                form.appendChild(thumb);
                form.appendChild(inputId);
                form.appendChild(inputCompanyName);
                form.appendChild(inputPicture);
                form.appendChild(inputCourriel);
                form.appendChild(inputRole);
                form.appendChild(inputRevoked);
                form.appendChild(saveButton);
                form.appendChild(resetButton);
                form.appendChild(deleteButton);
                form.appendChild(keyButton);

                tabContent.appendChild(form);     

            });

        } catch (error) {

            // pour le moment on ne va qu'afficher l'erreur
            console.log(error.message);
        }

    },

    // Associer le bouton "Create" avec la fonction "createClient"
    createClientSubmitBindEvent : () => {

        try {

            const form = document.querySelector(ClientTab.createFormId);
            form.addEventListener('submit', async (event) => { await ClientTab.createClient(event) } );

        } catch (error) {

            // pour le moment on ne va qu'afficher l'erreur
            console.log(error.message);
        }


    },

    // Créer un client par appel API
    createClient : async (event) => {

        try {

            event.preventDefault();

            const form = document.querySelector(ClientTab.createFormId);

            ClientTab.disableFormButtons(form);

            // const data = {

            //     companyName : form.elements[CONST.CLIENT.companyName].value,

            //     // .split('\\').pop() est temporaire car on simule le fichier en utilisant son nom
            //     picture : form.elements[CONST.CLIENT.picture].value.split('\\').pop(),

            //     courriel : form.elements[CONST.CLIENT.courriel].value

            // };

            // console.log(data);

            // Normalement ici on devrait valider les données avant l'appel à l'API

            // === Compléter la suite de la fonction ===

            // Appel à l'API pour créer le client

            // === Exemple : envoyer un corps encodé en URL, pas de fichier ===
            // const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.createClient.route, {
            //     method: CONST.ROUTE.createClient.method,
            //     headers: {
            //         [CONST.HEADER.contentType]: CONST.CONTENT_TYPE.formUrlEncoded
            //     },
            //     body: new URLSearchParams(data)
            // });
            // =========================================================

            // === Exemple : envoyer un corps JSON, pas de fichier ===
            // const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.createClient.route, {
            //     method: CONST.ROUTE.createClient.method,
            //     headers: {
            //         [CONST.HEADER.contentType]: CONST.CONTENT_TYPE.applicationJson
            //     },
            //     body: JSON.stringify(data)
            // });
            // =========================================================

            // Exemple : construire formData manuellement
            // Ici les données seront un JSON

            // const formData = new FormData();

            // formData.append('data', JSON.stringify(
            //          {
            //          companyName : form.elements[CONST.CLIENT.companyName].value,
            //          courriel : form.elements[CONST.CLIENT.courriel].value
            //          }
            // ));

            // formData.append('picture', form.elements[CONST.CLIENT.picture].files[0]);

            // const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.createClient.route, {
            //     method: CONST.ROUTE.createClient.method,
            //     credentials: 'include',
            //     body: formData
            // });
            // =========================================================

            // Envoyer le formulaire sans manipulation
            const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.createClient.route, {
                method: CONST.ROUTE.createClient.method,
                credentials: 'include',
                body: new FormData(form)
            });


            // === Idée de code à utiliser pour la suite ===
            // form.reset();
            // form.elements['companyName'].focus();
            // response.headers.get('Location')
            // ClientTab.loadList();            
            // ClientTab.disableFormButtons(form,false);

            // === Utilisez les constantes pour les textes ===
            // ClientTab.displayGlobalMessage('The client has been created', true);
            // ClientTab.displayGlobalMessage('The client email already exists',false);
            // ClientTab.displayGlobalMessage('An error has occurred', false);

            // === Utilisez un switch() car il y a 4 cas possibles ===
            switch(response.status){

                case CONST.HTTP_STATUS.Created:

                    console.log(response.headers.get(CONST.HEADER.location));

                    const client = await response.json();

                    form.reset();
                    form.elements[CONST.CLIENT.companyName].focus();

                    ClientTab.loadList();

                    ClientTab.displayGlobalMessage(CONST.TEXT.clientCreated, true);

                    if (client.apiKey) {
                        window.prompt('API Key', client.apiKey);
                    }

                    break;

                case CONST.HTTP_STATUS.Conflict:

                    ClientTab.displayGlobalMessage(CONST.TEXT.clientEmailAlreadyExists, false);

                    form.elements[CONST.CLIENT.courriel].focus();

                    break;

                case CONST.HTTP_STATUS.BadRequest:

                    ClientTab.displayGlobalMessage(CONST.TEXT.fieldsMissingValuesInvalid, false);

                    break;

                case CONST.HTTP_STATUS.UnsupportedMediaType:

                    ClientTab.displayGlobalMessage(CONST.TEXT.unsupportedMediaType, false);

                    break;

                case CONST.HTTP_STATUS.ContentTooLarge:

                    ClientTab.displayGlobalMessage(CONST.TEXT.contentTooLarge, false);

                    break;

                default:

                    ClientTab.displayGlobalMessage(CONST.TEXT.errorOccurred, false);

                    break;

            }

            ClientTab.disableFormButtons(form, false);

        } catch (error) {

            // pour le moment on ne va qu'afficher l'erreur
            console.log(error.message);

        }                   

    },

    // Enregistrer la modification du client par appel API
    saveClient : async (event, id) => {

        try {

            event.preventDefault();

            const form = event.target.parentElement;

            ClientTab.disableFormButtons(form);

            const companyNameInput = form.elements[CONST.CLIENT.companyName];
            const pictureInput = form.elements[CONST.CLIENT.picture];
            const courrielInput = form.elements[CONST.CLIENT.courriel];
            const revokedInput = form.elements[CONST.CLIENT.revoked];

            // On va obtenir la valeur des champs
            const data = {

                companyName : companyNameInput.value,

                // .split('\\').pop() est temporaire car onsimule le fichier en utilisant son nom
                picture : pictureInput.value.split('\\').pop(),

                courriel : courrielInput.value,

                revoked : revokedInput.value

            };

            const formData = new FormData();
            formData.append(CONST.CLIENT.companyName, companyNameInput.value);
            formData.append(CONST.CLIENT.picture, pictureInput.files[0]);
            formData.append(CONST.CLIENT.courriel, courrielInput.value);
            formData.append(CONST.CLIENT.revoked, revokedInput.value);

            // On va retirer ceux qui n'ont pas changé
            if (data.companyName === companyNameInput.dataset.companyName) formData.delete(CONST.CLIENT.companyName);

            if (
                data.picture === pictureInput.dataset.picture ||
                data.picture === ''
            ) {
                formData.delete(CONST.CLIENT.picture);
                pictureInput.value = '';
            }

            if (data.courriel === courrielInput.dataset.courriel) formData.delete(CONST.CLIENT.courriel);

            if (data.revoked === revokedInput.dataset.revoked) formData.delete(CONST.CLIENT.revoked);

            // Normalement ici on devrait valider les données avant l'appel à l'API

            // Nous n'avons aucune nouvelle donnée, on quitte la fonction
            if (Object.keys(Object.fromEntries(formData)).length === 0) {
                 ClientTab.disableFormButtons(form,false);
                 return;
            }            

            // ici on simule la réponse juste pour que le code fonctionne
            // le temps que vous puissiez compléter la fonction
            let response = {};
            response.status = 204;

            // === Compléter la suite de la fonction ===

            // Appel API PUT ou PATCH ?

            // Changement complet ou partiel de la ressource ?
            // Sélectionnez le bon objet de CONST.ROUTE
            const action = Object.keys(Object.fromEntries(formData)).length === 4 ? CONST.ROUTE.updateClient : CONST.ROUTE.modifyClient;

            // const action = Object.keys(data).length === 4 ? ... : ...;

            // let action = {};
            // if (Object.keys(data).length === 4) {
            //     action = ...
            // } else {
            //     action = ...
            // }

            response = await fetch(CONST.API_DOMAIN + action.route + '/' + id, {
                method : action.method,
                credentials: 'include',
                body: formData
            });

            switch (response.status) {

                case CONST.HTTP_STATUS.NoContent:

                    if (formData.has("companyName")) {

                        companyNameInput.dataset.companyName = companyNameInput.value;

                    }

                    if (formData.has("picture")) {

                        pictureInput.value = '';

                    }

                    if (formData.has("courriel")) {

                        courrielInput.dataset.courriel = courrielInput.value; 

                    }

                    if (formData.has("revoked")) {

                        revokedInput.dataset.revoked = revokedInput.value;

                    }

                    ClientTab.loadList();

                    ClientTab.displayGlobalMessage(CONST.TEXT.clientSaved);

                    break;

                case CONST.HTTP_STATUS.BadRequest:

                    ClientTab.displayGlobalMessage(CONST.TEXT.fieldsMissingValuesInvalid, false);

                    break;

                case CONST.HTTP_STATUS.NotFound:

                    ClientTab.displayGlobalMessage(CONST.TEXT.clientNotExists, false);

                    break;

                case CONST.HTTP_STATUS.Conflict:

                    ClientTab.displayGlobalMessage(CONST.TEXT.clientEmailAlreadyExists, false);

                    break;

                case CONST.HTTP_STATUS.UnsupportedMediaType:

                    ClientTab.displayGlobalMessage(CONST.TEXT.unsupportedMediaType, false);

                    break;

                case CONST.HTTP_STATUS.ContentTooLarge:

                    ClientTab.displayGlobalMessage(CONST.TEXT.contentTooLarge, false);

                    break;

                default :

                    ClientTab.displayGlobalMessage(CONST.TEXT.errorOccurred, false);

                    break;
            }

            ClientTab.disableFormButtons(form, false);

        } catch (error) {

            // pour le moment on ne va qu'afficher l'erreur
            console.log(error.message);

        } 

    },

    // Remettre les valeurs originales du client grâce à "dataset"
    resetClient : async (event) => {

        try {

            event.preventDefault();
            const form = event.target.parentElement;

            form.elements[CONST.CLIENT.companyName].value = form.elements[CONST.CLIENT.companyName].dataset.companyName;
            form.elements[CONST.CLIENT.picture].value = '';
            form.elements[CONST.CLIENT.courriel].value = form.elements[CONST.CLIENT.courriel].dataset.courriel;
            form.elements[CONST.CLIENT.revoked].value = form.elements[CONST.CLIENT.revoked].dataset.revoked;

        } catch (error) {

            // pour le moment on ne va qu'afficher l'erreur
            console.log(error.message);
        } 

    },

    // Supprimer un client par appel API
    deleteClient : async (event, id) => {

        try {

            event.preventDefault();
            console.log('Delete: ' + id);

            // === Compléter la suite de la fonction ===

            // Appel API
            const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.deleteClient.route + '/' + id, {
                method: CONST.ROUTE.deleteClient.method,
                credentials: 'include'
            });

            switch(response.status) {

                case CONST.HTTP_STATUS.NoContent:

                    ClientTab.loadList();
                    ClientTab.displayGlobalMessage(CONST.TEXT.clientDeleted);

                    break;

                case CONST.HTTP_STATUS.NotFound:

                    ClientTab.displayGlobalMessage(CONST.TEXT.clientNotExists, false);

                    break;

                default :

                    ClientTab.displayGlobalMessage(CONST.TEXT.errorOccurred, false);

                    break;

            }            

        } catch (error) {

            // pour le moment on ne va qu'afficher l'erreur
            console.log(error.message);
        } 

    },

    // Générer une clé API pour un client
    generateClientKey : async (event, id) => {

        try {

            event.preventDefault();

            const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.generateClientKey.route + '/' + id + '/key', {
                method: CONST.ROUTE.generateClientKey.method,
                credentials: 'include'
            });

            switch(response.status) {

                case CONST.HTTP_STATUS.Created:

                    const client = await response.json();

                    window.prompt('API Key', client.apiKey);

                    break;

                case CONST.HTTP_STATUS.NotFound:

                    ClientTab.displayGlobalMessage(CONST.TEXT.clientNotExists, false);

                    break;

                default:

                    ClientTab.displayGlobalMessage(CONST.TEXT.errorOccurred, false);

                    break;

            }

        } catch (error) {

            // pour le moment on ne va qu'afficher l'erreur
            console.log(error.message);
        }

    },

    // Fonctions utilitaires, pourrait être déplacé dans tools.js
    displayGlobalMessage(message = null, success = null){

        const globalMessage = document.querySelector(ClientTab.globalMessageId);

        if (success ?? true) {

            globalMessage.classList.toggle('text-danger', false);
            globalMessage.classList.toggle('text-success', true);

        } else {

            globalMessage.classList.toggle('text-success', false);
            globalMessage.classList.toggle('text-danger', true);

        }

        globalMessage.textContent = message ?? '';

        if (typeof ClientTab.timerId === "number") {

            clearTimeout(ClientTab.timerId);
            ClientTab.timerId = undefined;

        }

        ClientTab.timerId = setTimeout(() => {
            ClientTab.displayGlobalMessage();
        }, 5000);

    }, 

    disableFormButtons (form, disable = true) {

        form.querySelectorAll('button').forEach( (b) => {
            b.disabled = disable;
        });

    }

};

export default ClientTab;