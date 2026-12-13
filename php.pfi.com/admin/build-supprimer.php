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

const ACTIVE_PAGE = Page::AdminBuildDelete;

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?? false;

$source = $_GET['source'] ?? null;

if ($id === false) {

    header('Location: ' . Page::AdminBuilds->url());

}
if ($source !== 'api') {
    $connexion = Database::getConnexion($dbConfig);
    $build = BuildDAL::selectById($connexion, $id);
} else {
    $build = API::getBuild($id);

    $apiProducts = API::getParts(); //Pour l'affichage seulement 

    $partNames = array_column($apiProducts, 'name', 'idPart');
    $build['cpu'] = $partNames[$build['cpu']] ?? 'Inconnu';
    $build['ram'] = $partNames[$build['ram']] ?? 'Inconnu';
    $build['gpu'] = $partNames[$build['gpu']] ?? 'Inconnu';
    $build['motherboard'] = $partNames[$build['motherboard']] ?? 'Inconnu';
    $build['source'] = 'api';
    var_dump($build);
}

if (empty($build)) {

    //header('Location: '. Page::AdminBuilds->url());

}

$action = $_GET['action'] ?? '';

if ($action === 'delete') {
    var_dump($_GET);
    var_dump($id);
    var_dump($source);

    // Si l'image était unique au produit on devrait aussi la supprimer
    // unlink(path)
    if ($source !== 'api') {
        $Build = BuildDAL::deleteById($connexion, $id);
    } else {
        API::testDelete($id);
    }

    //header('Location: '. Page::AdminBuilds->url());

}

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
            <h1 class="py-3 mt-3">Supprimer un build</h1>

            <hr>
            <a href="<?= Page::AdminBuilds->url() ?>"
                class="btn btn-success mt-auto align-self-start"><?= Page::AdminBuilds->text() ?></a>
            <hr>

            <!--Bloc produits-Trucks block-->
            <div class="text-body-secondary pt-3">



                <p class="pb-3 mb-0 large lh-sm">
                <div>ID : <?= $build['idBuild'] ?></div>
                <h5 class="card-title"><?= $build['category'] ?></h5>
                <p class="card-text "><strong>CPU:</strong> <?= $build['cpu'] ?></p>
                <p class="card-text "><strong>RAM:</strong> <?= $build['ram'] ?></p>
                <p class="card-text "><strong>GPU:</strong> <?= $build['gpu'] ?></p>
                <p class="card-text "><strong>Motherboard:</strong> <?= $build['motherboard'] ?></p>
                </p>

                <p>
                    <a href="<?= Page::AdminBuildDelete->url() . '?id=' . $build['idBuild'].
                            (($build['source'] ?? '') === 'api' ? '&source=api' : '') ?>&action=delete"
                        class="btn btn-danger mt-auto align-self-start">Confirmer</a>
                </p>

            </div>
            <!--Bloc produits-Trucks block-->

        </main>

        <!--Bloc pied de page-Footer block-->
        <?php include_once TEMPLATE . '/footer.php'; ?>
        <!--Bloc pied de page-Footer block-->

    </div>
    <!--Contenant principal-->

</body>

</html>