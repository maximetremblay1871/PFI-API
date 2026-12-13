<?php

//Commun à toutes les pages
require_once '../core/error-exception.php';
require_once '../src/initialization.php';
require_once SRC . '/Page.php';
require_once VENDOR . '/RentalFleet/API.php';

notAdminRedirectHome();

// Spécifique à cette page
require_once CORE . '/Database.php';
require_once SRC . '/BuildDAL.php';

const ACTIVE_PAGE = Page::AdminBuilds;

$builds = BuildDAL::selectAll(Database::getConnexion($dbConfig));
// Produits provenant de l'API
$apiBuilds = API::getBuilds();

foreach($apiBuilds as $apiProduct) {

    $builds[] = [

        'idBuild' => $apiProduct['idBuild'],
        'cpu' => $apiProduct['cpu'],
        'ram' => $apiProduct['ram'],
        'gpu' => $apiProduct['gpu'],
        'motherboard' => $apiProduct['motherboard'],
        'category' => $apiProduct['category'],
        'source' => 'api'

    ];
    
} 
$apiProducts = API::getParts();

$partNames = array_column($apiProducts, 'name', 'idPart');
foreach ($builds as &$build) {

    if (($build['source'] ?? '') !== 'api') { //Si ça ne vient pas de l'API on skip (on met le nom des parts à la place des id)
        continue;
    }

    $build['cpu'] = $partNames[$build['cpu']] ?? 'Inconnu';
    $build['ram'] = $partNames[$build['ram']] ?? 'Inconnu';
    $build['gpu'] = $partNames[$build['gpu']] ?? 'Inconnu';
    $build['motherboard'] = $partNames[$build['motherboard']] ?? 'Inconnu';
}

unset($build);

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
            <h1 class="py-3 mt-3">Gestion des builds</h1>

    

            <!--Bloc camions-Trucks block-->
                        
            <?php foreach ($builds as $build) : ?>

            <div class="text-body-secondary pt-3"> 
                
                
             <div class="card mt-4 ">
                        
            <div class="card-body d-flex flex-column">
                
                <h5 class="card-title"><?= $build['category'] ?></h5>
                <p class="card-text "><strong>CPU:</strong> <?= $build['cpu'] ?></p>   
                <p class="card-text "><strong>RAM:</strong> <?= $build['ram'] ?></p>    
                <p class="card-text "><strong>GPU:</strong> <?= $build['gpu'] ?></p>    
                <p class="card-text "><strong>Motherboard:</strong> <?= $build['motherboard'] ?></p>                 
                
                
            </div>
        </div>
                
                <p>
                 
                    <a href="<?= Page::AdminBuildDelete->url() . '?id=' . $build['idBuild'].
                            (($build['source'] ?? '') === 'api' ? '&source=api' : '') ?>" class="btn btn-danger mt-auto align-self-start"><?= Page::AdminBuildDelete->text() ?></a>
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

