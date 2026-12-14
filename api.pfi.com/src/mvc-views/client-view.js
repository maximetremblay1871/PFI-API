const ClientView = {

    single: (client) => {

        return {

            id: client.id,
            companyName: client.companyName,
            email: client.email,
            picture: client.picture,
            role: client.role,
            revoked: client.revoked

        };

    },

    collection: (clients) => {


       // Map va créer un tableau avec tous les résultats 
        return clients.map(ClientView.single);

    }

};

export default ClientView;