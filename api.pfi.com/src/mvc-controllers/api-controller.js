import { ResponseManager } from '#tools';
import ApiView from '#mvc-views/api-views.js';

const ApiController = {

    index: async (req, res) => {

        try {

            // Par simplicité, on va déclarer les données manuellement dans un objet
            const collections = {

                self : {
                    href : '/'
                },

                parts : {
                    href : '/parts',
                    title: 'Manage parts'
                },

                builds : {
                    href : '/builds',
                    title: 'Manage builds'
                },

                clients : {
                    href : '/clients',
                    title: 'Manage clients'
                }

            };

            ResponseManager.send(req, res, 200, 
                ApiView.collection(collections),
                {
                    'Content-Type' : 'application/hal+json'
                }
            );

            return true;

        } catch (err) {

            throw err;

        }        

    }    

};

export default ApiController;