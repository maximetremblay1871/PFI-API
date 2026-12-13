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
require_once CORE . '/Upload.php';

const ACTIVE_PAGE = Page::AdminPartEdit;

$messages = [];
$globalMessageColor = 'text-danger';

$allowedTypes = ['image/png', 'image/jpeg', 'image/avif', 'image/webp'];

$name = '';
$description = '';
$image = '';
$alt = '';

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?? false;
$source = $_GET['source'] ?? null;

if ($id === false) {

    header('Location: '. Page::AdminParts->url());

}
if ($source !== 'api'){
$connexion = Database::getConnexion($dbConfig);
$part = PartDAL::selectById($connexion, $id);
}
else{
    $part = API::getPart($id);
    $part['source'] = 'api'
  ;
}

if ($part === false) {

    header('Location: '. Page::AdminParts->url());

}

if (IS_POST) {
    $data = [];
    //var_dump($_POST);
    //var_dump($_FILES);

    // Volontairement ici nous ne validons pas l'image ou la taille du texte)
    // Normalement nous ferions toute la série des validations
    
    $name = $_POST['name'] ?? '';
    if (empty($name)) {
        $name = $part['name'];
    }
    else{
        $data['name'] = $name; 
    }

    $description = $_POST['description'] ?? '';
    if (empty($description)) {
        $description = $part['description'];
    }
    else{
        $data['description'] = $description;
    }
    $category = $_POST['category'] ?? '';
    if (empty($category)) {
        $category = $part['category'];
    }
    else{
        $data['category'] = $category;
    }

    // Comme l'image n'est pas obligatoire, on doit partir de l'information en base de donnée
   $image = $part['picture'];
    
    $price = (float)$_POST['price'] ?? 0;
    if ($price === 0) {
        $price = (float)$part['price'];
    }
    else{
        $data['price'] = $price;
    }

    //var_dump($messages);

    if(empty($messages)) {
        //Local PHP
       
        if ($source !== 'api'){
        if (!empty($_FILES['image']['name']) && Upload::move('image', UPLOAD, $allowedTypes)) {
            
            $image = $_FILES['image']['name'];

        }
        
        if (PartDAL::updateById($connexion, $id, $category,$name, $description, $image, $price)) {

            $messages['global'] = 'Le produit a été modifié.';
            $globalMessageColor = 'text-success';

        } else {

            $messages['global'] = 'Une erreur est survenue au moment de l\'enregistrement.';

        }
        }
        else{
            //API
                if ($_FILES['image']['error'] === UPLOAD_ERR_OK) {

            $data['picture'] = new CURLFile(
                $_FILES['image']['tmp_name'],
                $_FILES['image']['type'],
                $_FILES['image']['name']
            );

        }
            if (count($data) === 5){
                //PUT
                API::testPut($id,$data);
                $messages['global'] = 'Le produit a été modifié PUT.';
            $globalMessageColor = 'text-success';
            }
            else if (!empty($data)){
                //PATCH
                API::testPatch($id,$data);
                $messages['global'] = 'Le produit a été modifié PATCH.';
            $globalMessageColor = 'text-success';
            }
            else{
                $messages = 'Tous les champs sont vides';
            }
        }

    } else {

        $messages['global'] = 'Le formulaire est invalide.';

    }
 
} else{

    // Affichage par défaut
    $name = $part['name'];
    $description = $part['description'];
    $image = $part['picture'];
    $price = $part['price'];
    $category = $part['category'];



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
            <h1 class="py-3 mt-3">Modifier un produit</h1>

            <hr>
            <a href="<?= Page::AdminParts->url() ?>" class="btn btn-success mt-auto align-self-start"><?= Page::AdminParts->text() ?></a>
            <hr>

            <!--Bloc formulaire-->
            <div class="col-md-4 mx-auto">                         

                <form method="post" enctype="multipart/form-data" novalidate>

                    <div class="mb-3">
                        <label for="name" class="form-label"><span class="text-danger">*</span> Nom</label>
                        <input name="name" type="text" class="form-control" id="name" aria-describedby="nameHelp" value="<?= htmlspecialchars($name) ?>" autofocus>
                        <div id="nameHelp" class="form-text text-danger"><?= $messages['name'] ?? '' ?></div>
                    </div>

                    <div class="mb-3">
                        <label for="description" class="form-label"><span class="text-danger">*</span>Description</label>
                        <input name="description" type="text" class="form-control" id="description" aria-describedby="descriptionHelp" value="<?= htmlspecialchars($description) ?>">
                        <div id="descriptionHelp" class="form-text text-danger"><?= $messages['description'] ?? '' ?></div>
                    </div>
                    <div class="mb-3">
                        <label for="price" class="form-label"><span class="text-danger">*</span>Prix</label>
                        <input name="price" type="number" class="form-control" id="price" aria-describedby="priceHelp" value="<?=$price?>">
                        <div id="priceHelp" class="form-text text-danger"><?= $messages['price'] ?? '' ?></div>
                    </div>
                     <div>
                        <label for="price" class="form-label"><span class="text-danger">*</span>Catégorie</label> <br>
                        <input name="category" type="radio"  id="CPU" aria-describedby="priceHelp" value="cpu" <?= ($category === 'cpu') ? 'checked' : '' ?>>
                        <label for="CPU"> CPU</label><br>
                        <input name="category" type="radio"  id="GPU" aria-describedby="priceHelp" value="gpu" <?= ($category === 'gpu') ? 'checked' : '' ?>>
                        <label for="GPU"> GPU</label><br>
                        <input name="category" type="radio"  id="RAM" aria-describedby="priceHelp" value="ram" <?= ($category === 'ram') ? 'checked' : '' ?>>
                        <label for="RAM"> RAM</label><br>
                        <input name="category" type="radio" id="Motherboard" aria-describedby="priceHelp" value="motherboard" <?= ($category === 'motherboard') ? 'checked' : '' ?>>
                        <label for="Motherboard"> Motherboard</label><br>
                  
                        <div id="priceHelp" class="form-text text-danger"><?= $messages['price'] ?? '' ?></div>
                    </div>

                    <div class="mb-3">
                        <label for="image" class="form-label"><span class="text-danger"></span>Image</label>
                        <input name="image" type="file" class="form-control" id="image" aria-describedby="imageHelp" accept=".jpg,.png,.webp,.avif">
                        <div id="imageHelp" class="form-text text-danger"><?= $messages['image'] ?? '' ?></div>
                    </div>
                        <?php 
                // Déterminer sur quel domaine est l'image pour avoir le bon URL
                $imgSource = PRODUCT_IMG;

                if (!empty($part['source']) && $part['source'] == 'api'){
                    $imgSource = API_CDN;
                }
            ?>
                     <img class="pb-3" style="max-width:250px"  src="<?= $imgSource . '/' . $part['picture'] ?>"  alt="<?= $part['name'] ?>">
                


                    
                    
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

