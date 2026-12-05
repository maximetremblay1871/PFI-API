<?php

//Commun à toutes les pages
require_once 'core/error-exception.php';
require_once 'src/initialization.php';
require_once 'src/Page.php';

// Spécifique à cette page
require_once CORE . '/Database.php';
require_once SRC . '/PartDAL.php';
require_once SRC . '/BuildDAL.php';
require_once CORE . '/Upload.php';

const ACTIVE_PAGE = Page::BuildAdd;
notAuthRedirectHome();
$connexion = Database::getConnexion($dbConfig);
$messages = [];

$globalMessageColor = 'text-danger';

$cpus = [];
$rams = [];
$gpus = [];
$motherboards = [];
$parts = PartDAL::selectAll($connexion);

foreach ($parts as $part) {
    switch ($part['category']) {
        case 'cpu':
            $cpus[] = $part;
            break;
        case 'ram':
            $rams[] = $part;
            break;
        case 'gpu':
            $gpus[] = $part;
            break;
        case 'motherboard':
            $motherboards[] = $part;
            break;
    }
}



$cpu = 0;
$ram = 0;
$gpu = 0;
$motherboard = 0;
$category = '';


if (IS_POST) {

    //var_dump($_POST);
    //var_dump($_FILES);

    // Volontairement ici nous ne validons pas l'image ou la taille du texte)
    // Normalement nous ferions toute la série des validations

    $gpu = (int)$_POST['gpu'] ?? 0;
    if ($gpu === 0) {
        $messages['gpu'] = 'Le GPU est obligatoire.';
       
    }

    $cpu = (int)$_POST['cpu'] ?? 0;
    if ($cpu === 0) {
        $messages['cpu'] = 'Le CPU est obligatoire.';
       
    }
    $ram = (int)$_POST['ram'] ?? 0;
    if ($ram === 0) {
        $messages['ram'] = 'La RAM est obligatoire.';
       
    }
     $motherboard = (int)$_POST['motherboard'] ?? 0;
    if ($motherboard === 0) {
        $messages['motherboard'] = 'La carte mère est obligatoire.';
       
    }
 $category = $_POST['category'] ?? '';
    if (empty($category)) {
        $messages['category'] = 'La catégorie est obligatoire.';
       
    }
    //var_dump($messages);

    if(empty($messages)) {



        if (BuildDAL::insertOne($connexion, $cpu,$ram, $gpu, $motherboard, $category)) {

            $messages['global'] = 'Le produit a été ajouté.';
            $globalMessageColor = 'text-success';

        } else {

            $messages['global'] = 'Une erreur est survenue au moment de l\'enregistrement.';

        }

    } else {

        $messages['global'] = 'Le formulaire est invalide.';

    }
 
 } 
 //else{

//     // Affichage par défaut
//     $name = $part['name'];
//     $description = $part['description'];
//     $image = $part['image'];
//     $price = $part['price'];
//     $category = $part['category'];


//     $messages['global'] = 'Tous les champs, sauf image, sont obligatoires.';

// }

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
            <h1 class="py-3 mt-3">Ajouter un build</h1>

            <hr>
            <a href="<?= Page::Build->url() ?>" class="btn btn-success mt-auto align-self-start"><?= Page::Build->text() ?></a>
            <hr>

            <!--Bloc formulaire-->
            <div class="col-md-4 mx-auto">                         

                      <form method="post" enctype="multipart/form-data" novalidate>

                    <div class="mb-3">
                        <label for="gpu" class="form-label"><span class="text-danger">*</span> GPU : </label>
                        <select name="gpu" type="text" class="form-control" id="gpu" aria-describedby="gpuHelp" value="<?= htmlspecialchars($gpu) ?>" autofocus>
                            <option value="">Sélectionnez un GPU</option>
                            <?php foreach ($gpus as $item): ?>
                                <option value="<?= $item['idPart'] ?>" <?= $gpu === $item['idPart'] ? 'selected' : '' ?>><?= $item['name'] ?></option>
                            <?php endforeach; ?>
                        </select>
                        <div id="gpuHelp" class="form-text text-danger"><?= $messages['gpu'] ?? '' ?></div>
                    </div>
                    <div class="mb-3">
                        <label for="cpu" class="form-label"><span class="text-danger">*</span> CPU : </label>
                        <select name="cpu" type="text" class="form-control" id="cpu" aria-describedby="cpuHelp" value="<?= htmlspecialchars($cpu) ?>" autofocus>
                            <option value="">Sélectionnez un CPU</option>
                        <?php foreach ($cpus as $item): ?>
                                <option value="<?= $item['idPart'] ?>" <?= $cpu === $item['idPart'] ? 'selected' : '' ?>><?= $item['name'] ?></option>
                            <?php endforeach; ?>
                        </select>
                        <div id="cpuHelp" class="form-text text-danger"><?= $messages['cpu'] ?? '' ?></div>
                    </div>
                    <div class="mb-3">
                        <label for="ram" class="form-label"><span class="text-danger">*</span> RAM : </label>
                        <select name="ram" type="text" class="form-control" id="ram" aria-describedby="ramHelp" value="<?= htmlspecialchars($ram) ?>" autofocus>
                            <option value="">Sélectionnez de la RAM</option>
                         <?php foreach ($rams as $item): ?>
                                <option value="<?= $item['idPart'] ?>" <?= $ram === $item['idPart'] ? 'selected' : '' ?>><?= $item['name'] ?></option>
                            <?php endforeach; ?>
                        </select>
                        <div id="ramHelp" class="form-text text-danger"><?= $messages['ram'] ?? '' ?></div>
                    </div>
                    <div class="mb-3">
                        <label for="motherboard" class="form-label"><span class="text-danger">*</span> Motherboard : </label>
                        <select name="motherboard" type="text" class="form-control" id="motherboard" aria-describedby="motherboardHelp" value="<?= htmlspecialchars($motherboard) ?>" autofocus>
                            <option value="">Sélectionnez une carte mère</option>
                  <?php foreach ($motherboards as $item): ?>
                                <option value="<?= $item['idPart'] ?>" <?= $motherboard === $item['idPart'] ? 'selected' : '' ?>><?= $item['name'] ?></option>
                            <?php endforeach; ?>
                        </select>
                        <div id="motherboardHelp" class="form-text text-danger"><?= $messages['motherboard'] ?? '' ?></div>
                    </div>
                      <div class="mb-3">
                        <label for="category" class="form-label"><span class="text-danger">*</span>Catégorie</label>
                        <input name="category" type="text" class="form-control" id="category" aria-describedby="categoryHelp" value="<?= htmlspecialchars($category) ?>">
                        <div id="categoryHelp" class="form-text text-danger"><?= $messages['category'] ?? '' ?></div>
                    </div>
                    
                    
                    
                    <button type="submit" class="btn btn-primary">Enregistrer</button>

                </form>

                <div id="global-message" class="my-5 <?= $globalMessageColor ?>"><?= $messages['global'] ?? '' ?></dib>

            </div>
            <!--Bloc formulaire-->
                        
        </main>
        
        <!--Bloc pied de page-Footer block-->
        <?php include_once TEMPLATE . '/footer.php'; ?>
        <!--Bloc pied de page-Footer block-->
        
    </div>
    <!--Contenant principal-->
   
</body>
</html>

