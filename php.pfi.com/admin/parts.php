<?php

//Commun à toutes les pages
require_once '../core/error-exception.php';
require_once '../src/initialization.php';
require_once SRC . '/Page.php';
require_once VENDOR . '/RentalFleet/API.php';

notAdminRedirectHome();

// Spécifique à cette page
require_once CORE . '/Database.php';
require_once SRC . '/PartDAL.php';

const ACTIVE_PAGE = Page::AdminParts;

$products = PartDAL::selectAll(Database::getConnexion($dbConfig));
// Produits provenant de l'API
$apiProducts = API::getParts();

foreach ($apiProducts as $apiProduct) {

    $products[] = [

        'idPart' => $apiProduct['idPart'],
        'category' => $apiProduct['category'],
        'description' => $apiProduct['description'],
        'picture' => $apiProduct['picture'],
        'name' => $apiProduct['name'],
        'price' => $apiProduct['price'],
        'source' => 'api'

    ];

}

//Fin produits API

?>
<!DOCTYPE html>
<html lang="fr">

<!--Bloc entête document-Head block-->
<?php include_once TEMPLATE . '/head.php'; ?>
<!--Bloc entête document-Head block-->

<body>

    <!--Contenant principal pour largeur du contenu-Main container-->
    <div class="container">

        <!--Bloc entête-Header block-->
        <?php include_once TEMPLATE . '/header.php'; ?>
        <!--Bloc entête-Header block-->

        <main>
            <h1 class="py-3 mt-3">Gestion des parts</h1>



            <!--Bloc produits-Products block-->

            <?php foreach ($products as $product): ?>
                          <?php 
                // Déterminer sur quel domaine est l'image pour avoir le bon URL
                $imgSource = PRODUCT_IMG;

                if (!empty($product['source']) && $product['source'] == 'api'){
                    $imgSource = API_CDN;
                }
            ?>

                <div class="text-body-secondary pt-3">
                    <img class="pb-3" style="max-width:250px"  src="<?= $imgSource . '/' . $product['picture'] ?>"  alt="<?= $product['name'] ?>">
                

                    <p class="pb-3 mb-0 large lh-sm">
                        <strong class="d-block text-gray-dark"><?= $product['name'] ?></strong>
                    <div><?= $product['description'] ?></div>
                    </p>

                    <p>
                        <a href="<?= Page::AdminPartEdit->url() . '?id=' . $product['idPart'] .
                            (($product['source'] ?? '') === 'api' ? '&source=api' : '')
                            ?>" class="btn btn-primary mt-auto align-self-start">
                            <?= Page::AdminPartEdit->text() ?>
                        </a>

                    </p>

                </div>

                <hr>

            <?php endforeach; ?>


            <!--Bloc produits-Products block-->

        </main>

        <!--Bloc pied de page-Footer block-->
        <?php include_once TEMPLATE . '/footer.php'; ?>
        <!--Bloc pied de page-Footer block-->

    </div>
    <!--Contenant principal-->

</body>

</html>