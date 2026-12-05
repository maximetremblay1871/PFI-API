const ApiView = {

    single: (collection) => {

        const single = {
            href: collection.href
        }

        if (Object.hasOwn(collection, 'title')){
            single.title = collection.title;
        }

        return single; 

    }, 

    collection: (collections) => {

        const result = {
            _links : {},
            name : 'api.pfi.com'
        };

        Object.entries(collections).forEach( ([key, value]) => {

            result._links[key] = ApiView.single(value);

        });

        return result;

    }

};

export default ApiView;