<?php
enum Page
{
    case Home;
    case About;
    case Products;
    
    case Builds;
    case Availability;
    case Modify;
    case Order;
    case Cart;

    case Contact;    

    case Connexion;
    case Creation;
    case Logout;
    case Build;
    case Parts;
    case AdminParts;
    case AdminPartAdd;
    case AdminPartEdit;
    case AdminPartDelete;
    case PartAdd;
    case AdminBuilds;
    case AdminBuildAdd;
    case AdminBuildEdit;
    case AdminBuildDelete;
    case BuildAdd;

    public function text(): string {

        return match($this) {
            
            Page::Home => 'Accueil',
            Page::About => 'À propos',
            Page::Parts => 'Parts',
            Page ::Builds => 'Builds',
    
            Page::Build => 'Build',
            Page::Availability => 'Disponibilité',
            Page::Modify => 'Modifier',
            Page::Order => 'Commander',
            Page::Cart => 'Panier',
            
            Page::Contact => 'Contact',

            Page::Connexion => 'Connexion',
            Page::Creation => 'Création',
            Page::Logout => 'Déconnexion',

            Page::AdminParts => 'Gestion des parts',
            Page::PartAdd => 'Ajouter une part',
            Page::BuildAdd => 'Ajouter un build',
            Page::AdminPartEdit => 'Modifier cette part',
            Page::AdminPartDelete => 'Supprimer cette part',

            Page::AdminBuilds => 'Gestion des builds',
            Page::AdminBuildAdd => 'Ajouter un build',
            Page::AdminBuildEdit => 'Modifier ce build',
            Page::AdminBuildDelete => 'Supprimer ce build',

        };

    }

    public function url(): string {

        return match($this) {
            
            Page::Home => URL_ROOT,
   

            Page::Parts => URL_ROOT . 'parts.php',
            Page::Build => URL_ROOT . 'build.php',
            Page::Availability => URL_ROOT . 'location/disponibilite.php',
            Page::Modify => URL_ROOT . 'location/modifier.php',
            Page::Order => URL_ROOT . 'location/commander.php',
            Page::Cart => URL_ROOT . 'location/panier.php',

            Page::About => URL_ROOT . 'a-propos.php',
            Page::Contact => URL_ROOT . 'contact.php',

            Page::Connexion => URL_ROOT . 'connexion.php',
            Page::Creation => URL_ROOT . 'creation.php',
            Page::Logout => URL_ROOT . 'logout.php',
            Page::Builds => URL_ROOT . 'builds.php',
            Page::AdminParts => URL_ROOT . 'admin/parts.php',
            Page::AdminPartAdd => URL_ROOT . 'admin/part-ajouter.php',
            Page::AdminPartEdit => URL_ROOT . 'admin/part-modifier.php',
            Page::PartAdd => URL_ROOT . 'part-ajouter.php',
            Page::BuildAdd => URL_ROOT . 'build-ajouter.php',
    
            Page::AdminBuilds => URL_ROOT . 'admin/builds.php',
            Page::AdminBuildAdd => URL_ROOT . 'admin/build-ajouter.php',
            Page::AdminBuildEdit => URL_ROOT . 'admin/build-modifier.php',
            Page::AdminBuildDelete => URL_ROOT . 'admin/build-supprimer.php',

        };

    }

}