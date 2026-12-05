CREATE DATABASE `api-pfi-com`;
CREATE DATABASE `php-pfi-com`;

DROP TABLE IF EXISTS `build`;
CREATE TABLE IF NOT EXISTS `build` (
  `idBuild` int(11) NOT NULL AUTO_INCREMENT,
  `cpu` int(11) NOT NULL,
  `ram` int(11) NOT NULL,
  `gpu` int(11) NOT NULL,
  `motherboard` int(11) NOT NULL,
  `category` varchar(252) NOT NULL,
  PRIMARY KEY (`idBuild`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
COMMIT;

DROP TABLE IF EXISTS `part`;
CREATE TABLE IF NOT EXISTS `part` (
  `idPart` int(11) NOT NULL AUTO_INCREMENT,
  `category` varchar(252) NOT NULL,
  `name` varchar(252) NOT NULL,
  `description` varchar(252) NOT NULL,
  `picture` varchar(252) NOT NULL,
  `price` int(11) NOT NULL,
  PRIMARY KEY (`idPart`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
COMMIT;

DROP TABLE IF EXISTS `user`;
CREATE TABLE IF NOT EXISTS `user` (
  `id` int(4) NOT NULL AUTO_INCREMENT,
  `hash` varchar(255) NOT NULL,
  `role` int(1) NOT NULL DEFAULT 1,
  `revoked` int(1) NOT NULL DEFAULT 0,
  `picture` varchar(252) NOT NULL,
  `companyName` varchar(252) NOT NULL,
  `courriel` varchar(252) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
COMMIT;

use `api-pfi-com`;