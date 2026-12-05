const PartView = {

    single: (part) => {

        return {

            idPart: part.idPart,
            category: part.category,
            name: part.name,
            description: part.description,
            picture: part.picture,
            price: part.price

        };

    },

    collection: (parts) => {

        return parts.map(PartView.single);

    }

};

export default PartView;