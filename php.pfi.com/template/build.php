<?php

// Par simplicité on ne valide pas l'existence du fichier
require_once CORE . '/Database.php';
require_once SRC . '/BuildDAL.php';
require_once VENDOR . '/RentalFleet/API.php';

$connexion = Database::getConnexion($dbConfig);
$builds = [];


$search = $_GET['search'] ?? '';

if (!empty($search)) {

    $search = "%" . strtolower($search) . "%";
    $builds = BuildDAL::selectByTitle($connexion, $search);

} else {

    $builds = BuildDAL::selectAll($connexion);

}
// Produits provenant de l'API
$apiBuilds = API::getBuilds();

foreach($apiBuilds as $apiProduct) {

    $builds[] = [

        'id' => $apiProduct['idBuild'],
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


//Fin produits API

?>
<!--Ligne qui contient des colonnes-Row-->
<div class="row">
    
    <?php foreach($builds as $build) : ?>
     

    <!--Colonne-Column-->
    <div class="col-lg-4 d-flex align-items-stretch">                        
            
        <!--Carte-Card-->
        <div class="card mt-4 ">
                        
            <div class="card-body d-flex flex-column">
                
                <h5 class="card-title"><?= $build['category'] ?></h5>
                <p class="card-text "><strong>CPU:</strong> <?= $build['cpu'] ?></p>   
                <p class="card-text "><strong>RAM:</strong> <?= $build['ram'] ?></p>    
                <p class="card-text "><strong>GPU:</strong> <?= $build['gpu'] ?></p>    
                <p class="card-text "><strong>Motherboard:</strong> <?= $build['motherboard'] ?></p>                 
                
                
            </div>
        </div>
        
    </div>
    <!--Colonne-->

    <?php endforeach; ?>    

</div>
<!--Ligne--> 