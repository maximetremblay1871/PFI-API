<?php

class PartDAL
{

    public static function selectAll(PDO $connexion): array {

        $sql = "SELECT idPart,category,name,description,picture,price from part";

        $statement = $connexion->prepare($sql); 
             
        $statement->execute();

        // Retourne un tableau vide si aucune donnée
        return $statement->fetchAll();

    }

    
    public static function selectById(PDO $connexion, int $id): false|array {

        $sql = "SELECT idPart,category,name,description,picture,price from part where idPart = :id";

        $statement = $connexion->prepare($sql); 

        $statement->bindValue('id', $id, PDO::PARAM_INT);
             
        $statement->execute();

        // Retourne 'false' si aucune donnée
        return $statement->fetch();

    }
    
    public static function selectByTitle(PDO $connexion, string $search): array {

        $sql = "SELECT idPart,category,name,description,picture,price from part where lower(name) like :search";

        $statement = $connexion->prepare($sql); 

        $statement->bindValue('search', $search, PDO::PARAM_STR);
             
        $statement->execute();

        // Retourne un tableau vide si aucune donnée
        return $statement->fetchAll();

    }

    public static function insertOne(PDO $connexion, string $category, string $name, string $description, string $picture, float $price): bool {

        $sql = "insert into part (category, name, description, picture, price) values(:category, :name, :description, :picture, :price)";

        $statement = $connexion->prepare($sql); 

        $statement->bindValue('category', $category, PDO::PARAM_STR);
        $statement->bindValue('name', $name, PDO::PARAM_STR);
        $statement->bindValue('description', $description, PDO::PARAM_STR);
        $statement->bindValue('picture', $picture, PDO::PARAM_STR);
        $statement->bindValue('price', $price, PDO::PARAM_STR);
             
        return $statement->execute();

    }

    public static function updateById(PDO $connexion, int $id, string $category, string $name, string $description, string $picture, float $price): bool {

        $sql = "update part set category = :category, name = :name, description = :description, picture = :picture, price = :price where idPart = :id";

        $statement = $connexion->prepare($sql); 

        $statement->bindValue('category', $category, PDO::PARAM_STR);
        $statement->bindValue('name', $name, PDO::PARAM_STR);
        $statement->bindValue('description', $description, PDO::PARAM_STR);
        $statement->bindValue('picture', $picture, PDO::PARAM_STR);
        $statement->bindValue('price', $price, PDO::PARAM_STR);
        $statement->bindValue('id', $id, PDO::PARAM_INT);
             
        return $statement->execute();

    }

    public static function deleteById(PDO $connexion, int $id): bool {
        $sql = "delete from part where idPart = :id";

        $statement = $connexion->prepare($sql); 

        $statement->bindValue('id', $id, PDO::PARAM_INT);
             
        return $statement->execute();

    }
   
    
}





