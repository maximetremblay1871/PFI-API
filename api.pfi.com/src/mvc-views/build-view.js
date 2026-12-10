const BuildView = {

    single: (build) => {

        return {

            idBuild: build.idBuild,
            cpu: build.cpu,
            ram: build.ram,
            gpu: build.gpu,
            motherboard: build.motherboard,
            category: build.category

        };

    },

    collection: (builds) => {

        return builds.map(BuildView.single);

    }

};

export default BuildView;