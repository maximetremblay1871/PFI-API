<?php

//Commun à toutes les pages
require_once 'core/error-exception.php';
require_once 'src/initialization.php';
require_once 'src/Page.php';

// Spécifique à cette page
const ACTIVE_PAGE = Page::Home;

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
            <h1 class="py-3 mt-3">Le site de création de builds d'ordinateurs</h1>

            <!--Bloc ?-->
            <div class="px-4 py-5 my-5 text-center"> 
                <h1 class="fw-bold text-body-emphasis">LA référence</h1> 
                <div class="col-lg-9 mx-auto"> 
                    <p class="lead mb-4">
                        InfoFou vous permet de créer vos propres builds d'ordinateurs sur mesure. Vous pouvez choisir parmi une large gamme de composants de qualité, adaptés à vos besoins et à votre budget. Que vous soyez un joueur passionné, un créateur de contenu ou un professionnel exigeant, nous avons les pièces qu'il vous faut pour assembler la machine parfaite.
                    </p>
                    <p class="lead mb-4">
                       Vous pouvez ajouter des parts pour aider les autres personnes à avoir un inventaire complet de toutes les parts d'un ordinateur.
                    </p> 

    
                
                    <p class="lead mb-4">
                        Assemblez dans votre build, un CPU, une RAM, un GPU et un motherboard de votre choix. Sauvegarder votre build et partager le à tous les utilisateurs.
                    </p>


                    
                </div> 
            </div>
            <!--Bloc ?-->            

        </main>
        
        <!--Bloc pied de page-Footer block-->
        <?php include_once TEMPLATE . '/footer.php'; ?>
        <!--Bloc pied de page-Footer block-->
        
    </div>
    <!--Contenant principal-->
   
</body>
</html>

