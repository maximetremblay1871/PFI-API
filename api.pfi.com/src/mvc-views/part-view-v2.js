const PartViewV2 = {

    single: (part) => {

        return {

            idPart: part.idPart,
            category: part.category,
            name: part.name,
            description: part.description,
            picture: part.picture,
            price: part.price,

            _links: {
                self: {
                    href: '/v2/parts/' + part.idPart
                },
                collection: {
                    href: '/v2/parts'
                }
            }

        };

    },

    collection: (parts) => {

        return {

            _links: {
                self: {
                    href: '/v2/parts'
                }
            },

            _embedded: {
                parts: parts.map(PartViewV2.single)
            },

            count: parts.length

        };

    }

};

export default PartViewV2;