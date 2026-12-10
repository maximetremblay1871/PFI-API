const BuildViewV2 = {

    single: (build) => {

        return {

            idBuild: build.idBuild,
            cpu: build.cpu,
            ram: build.ram,
            gpu: build.gpu,
            motherboard: build.motherboard,
            category: build.category,

            _links: {
                self: {
                    href: '/v2/builds/' + build.idBuild
                },
                collection: {
                    href: '/v2/builds'
                }
            }

        };

    },

    collection: (builds) => {

        return {

            _links: {
                self: {
                    href: '/v2/builds'
                }
            },

            _embedded: {
                builds: builds.map(BuildViewV2.single)
            },

            count: builds.length

        };

    }

};

export default BuildViewV2;