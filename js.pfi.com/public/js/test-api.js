/*
    En plus d'utiliser HTTPie pour tester durant le développement,
    on peut utiliser un script fait à la main pour tester l'API automatiquement,
    mais des librairies et outils conçu pour ça existent déjà:

    Jest, Vitest, Node.js, Supertest...

    À chaque fois que vous voulez créer quelque chose, validez si un outil existe déjà.
*/

import * as CONST from './constants.js'

const TestClients = {

    runTests : async (tests) => {

        for (const fn of tests) {
            if(! await fn()) return false;
        }

        return true;

    },

    generateRandomString : (length = 8) => {
        const chars = 'abcdefghijklmnopqrstuvwxyz';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    },

    GET_clients_OK : async () => {

        try {

            console.log('-----------------------');
            console.log('Expected 200 OK : GET /clients');

            const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.getClients.route, {
                credentials: 'include'
            });

            switch(response.status) {
                case CONST.HTTP_STATUS.OK:
                    const data = await response.json();
                    console.log(data);
                    return true;

                default :
                    console.log(response);
                    break;
            }                

        } catch (error) {
            console.log(error);            
        }        

        return false;

    }, 

    GET_clients_NotFound : async () => {

        try {

            console.log('-----------------------');
            console.log('Expected 404 Not Found : GET /something');

            const response = await fetch(CONST.API_DOMAIN + '/something');

            switch(response.status) {
                case CONST.HTTP_STATUS.NotFound:
                    return true;

                default :
                    console.log(response);
                    break;
            }               

        } catch (error) {
            console.log(error);
        }        

        return false;

    }, 

    POST_clients_Created : async () => {

        try {

            console.log('-----------------------');
            console.log('Expected 201 Created : POST /clients');

            const data = {
                companyName: TestClients.generateRandomString(),
                picture: 'test.png',
                courriel: TestClients.generateRandomString() + '@test.com',
                password: 'Test1234!'
            };

            const response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.createClient.route, {
                method: CONST.ROUTE.createClient.method,
                headers: {
                    // 'Content-Type': 'application/x-www-form-urlencoded'
                    [CONST.HEADER.contentType]: CONST.CONTENT_TYPE.formUrlEncoded
                },
                credentials: 'include',
                body: new URLSearchParams(data)
            });

            switch(response.status) {
                case CONST.HTTP_STATUS.Created:
                    const data = await response.json();
                    console.log(data);
                    return true;

                case CONST.HTTP_STATUS.BadRequest:
                case CONST.HTTP_STATUS.Conflict:
                default :
                    console.log(response);
                    break;
            }

        } catch (error) {
            console.log(error);
        }        

        return false;

    },

    DELETE_clients_NoContent : async () => {

        try {

            console.log('-----------------------');
            console.log('Expected 204 No Content : DELETE /clients/:id');

            let response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.getClients.route, {
                credentials: 'include'
            });
            const clients = await response.json();
            const id = clients.at(-1).id;
            console.log('Last ID : ' + id);

            response = await fetch(CONST.API_DOMAIN + CONST.ROUTE.deleteClient.route + '/' + id, {
                method: CONST.ROUTE.deleteClient.method,
                credentials: 'include'
            });

            switch(response.status) {
                case CONST.HTTP_STATUS.NoContent:
                    return true;

                case CONST.HTTP_STATUS.NotFound:
                default :
                    console.log(response);
                    break;
            }    

        } catch (error) {
            console.log(error)
        }

        return false;

    },

};

await TestClients.runTests( 
    [
        TestClients.GET_clients_OK,
        TestClients.GET_clients_NotFound,
        TestClients.POST_clients_Created,
        TestClients.DELETE_clients_NoContent
    ]
);