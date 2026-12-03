<?php

class BuildDAL
{

    public static function selectAll(PDO $connexion): array {

        $sql = "SELECT  b.idBuild,cpu.name AS cpu,ram.name AS ram,gpu.name AS gpu,motherboard.name AS motherboard, b.category FROM build b
                INNER JOIN part cpu ON b.cpu = cpu.idPart
                INNER JOIN part ram ON b.ram = ram.idPart
                INNER JOIN part gpu ON b.gpu = gpu.idPart
                INNER JOIN part motherboard ON b.motherboard = motherboard.idPart";

        $statement = $connexion->prepare($sql); 
             
        $statement->execute();

        // Retourne un tableau vide si aucune donnée
        return $statement->fetchAll();

    }

    
    public static function selectById(PDO $connexion, int $id): false|array {

        $sql = "SELECT  b.idBuild,cpu.name AS cpu,ram.name AS ram,gpu.name AS gpu,motherboard.name AS motherboard, b.category FROM build b
                INNER JOIN part cpu ON b.cpu = cpu.idPart
                INNER JOIN part ram ON b.ram = ram.idPart
                INNER JOIN part gpu ON b.gpu = gpu.idPart
                INNER JOIN part motherboard ON b.motherboard = motherboard.idPart
                WHERE b.idBuild = :id";

        $statement = $connexion->prepare($sql); 

        $statement->bindValue('id', $id, PDO::PARAM_INT);
             
        $statement->execute();

        // Retourne 'false' si aucune donnée
        return $statement->fetch();

    }
    
    public static function selectByTitle(PDO $connexion, string $search): array {

        $sql = "SELECT  b.idBuild,cpu.name AS cpu,ram.name AS ram,gpu.name AS gpu,motherboard.name AS motherboard, b.category FROM build b
                INNER JOIN part cpu ON b.cpu = cpu.idPart
                INNER JOIN part ram ON b.ram = ram.idPart
                INNER JOIN part gpu ON b.gpu = gpu.idPart
                INNER JOIN part motherboard ON b.motherboard = motherboard.idPart
                WHERE lower(b.category) like :search";

        $statement = $connexion->prepare($sql); 

        $statement->bindValue('search', $search, PDO::PARAM_STR);
             
        $statement->execute();

        // Retourne un tableau vide si aucune donnée
        return $statement->fetchAll();

    }

    public static function insertOne(PDO $connexion, int $cpu, int $ram, int $gpu, int $motherboard, string $category): bool {

        $sql = "insert into build (cpu, ram, gpu, motherboard, category) values(:cpu, :ram, :gpu, :motherboard, :category)";

        $statement = $connexion->prepare($sql); 

        $statement->bindValue('cpu', $cpu, PDO::PARAM_INT);
        $statement->bindValue('ram', $ram, PDO::PARAM_INT);
        $statement->bindValue('gpu', $gpu, PDO::PARAM_INT);
        $statement->bindValue('motherboard', $motherboard, PDO::PARAM_INT);
        $statement->bindValue('category', $category, PDO::PARAM_STR);
             
        return $statement->execute();

    }

    public static function updateById(PDO $connexion, int $id, int $cpu, int $ram, int $gpu, int $motherboard, string $category): bool {

        $sql = "update build set cpu = :cpu, ram = :ram, gpu = :gpu, motherboard = :motherboard, category = :category where idBuild = :id";

        $statement = $connexion->prepare($sql); 

        $statement->bindValue('cpu', $cpu, PDO::PARAM_INT);
        $statement->bindValue('ram', $ram, PDO::PARAM_INT);
        $statement->bindValue('gpu', $gpu, PDO::PARAM_INT);
        $statement->bindValue('motherboard', $motherboard, PDO::PARAM_INT);
        $statement->bindValue('category', $category, PDO::PARAM_STR);
        $statement->bindValue('id', $id, PDO::PARAM_INT);
             
        return $statement->execute();

    }

    public static function deleteById(PDO $connexion, int $id): bool {

        $sql = "delete from build where idBuild = :id";

        $statement = $connexion->prepare($sql); 

        $statement->bindValue('id', $id, PDO::PARAM_INT);
             
        return $statement->execute();

    }

    
}





