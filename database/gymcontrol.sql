-- phpMyAdmin SQL Dump
-- Estructura de la base de datos `gymcontrol`

-- Crea la base de datos si no existe, asegurando el conjunto de caracteres correcto
CREATE DATABASE IF NOT EXISTS `gymcontrol` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

-- Selecciona la base de datos recién creada para ejecutar el resto del código
USE `gymcontrol`;

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- CREACIÓN DE TABLAS
-- --------------------------------------------------------

-- phpMyAdmin SQL Dump
-- Estructura de la base de datos `gymcontrol`

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- CREACIÓN DE TABLAS
-- --------------------------------------------------------

CREATE TABLE `actividad` (
  `id_actividad` int NOT NULL,
  `nombre_actividad` varchar(100) NOT NULL,
  `descripcion` longtext,
  `dias` varchar(100) DEFAULT NULL,
  `horario` varchar(100) DEFAULT NULL,
  `duracion` int DEFAULT NULL,
  `sueldo_por_hora` decimal(18,2) NOT NULL DEFAULT '0.00',
  `precio_mensual` decimal(18,2) NOT NULL DEFAULT '0.00',
  `imagen_url` varchar(255) DEFAULT NULL,
  `activa` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `actividad_profesor` (
  `id_actividad` int NOT NULL,
  `id_profesor` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `asistencia` (
  `id_asistencia` int NOT NULL,
  `usuario_id` int DEFAULT NULL,
  `actividad_id` int DEFAULT NULL,
  `hora_entrada` datetime(3) DEFAULT NULL,
  `hora_salida` datetime(3) DEFAULT NULL,
  `estado` enum('PENDIENTE','ADMITIDA','DENEGADA') DEFAULT 'PENDIENTE',
  `estado_salida` enum('PENDIENTE','REGISTRADA','RECHAZADA') DEFAULT NULL,
  `horas` decimal(18,2) DEFAULT NULL,
  `observacion` longtext,
  `fecha_solicitud` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `categoria` (
  `id_categoria` int NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text,
  `imagen_url` varchar(255) DEFAULT NULL,
  `activa` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `chat_ia` (
  `id` int NOT NULL,
  `id_usuario` int NOT NULL,
  `rol` enum('user','assistant') NOT NULL,
  `contenido` text NOT NULL,
  `fecha` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `cliente` (
  `id_usuario` int NOT NULL,
  `id_actividad` int NOT NULL,
  `fecha_inscripcion` datetime DEFAULT CURRENT_TIMESTAMP,
  `pago_mensual` varchar(20) DEFAULT 'NO',
  `fecha_vencimiento` date DEFAULT NULL,
  `aptitud_fisica` enum('APTO','NO APTO') DEFAULT 'APTO',
  `fecha_vencimiento_apto` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `configuracion` (
  `clave` varchar(100) NOT NULL,
  `valor` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `detalle_pedido` (
  `id_detalle` int NOT NULL,
  `id_pedido` int NOT NULL,
  `id_producto` int NOT NULL,
  `cantidad` int NOT NULL,
  `precio_unitario` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `notificacion` (
  `id_notificacion` int NOT NULL,
  `id_usuario` int NOT NULL,
  `mensaje` text NOT NULL,
  `tipo` varchar(50) DEFAULT 'INFO',
  `leida` tinyint(1) DEFAULT '0',
  `fecha` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `pedido` (
  `id_pedido` int NOT NULL,
  `id_usuario` int DEFAULT NULL,
  `fecha_pedido` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `total` decimal(10,2) DEFAULT '0.00',
  `estado` enum('Pendiente','Aprobado','Rechazado','Enviado','Cancelado','Entregado') DEFAULT 'Pendiente',
  `metodo_pago` varchar(50) DEFAULT NULL,
  `nombre_comprador` varchar(100) DEFAULT NULL,
  `email_comprador` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `producto` (
  `id_producto` int NOT NULL,
  `id_categoria` int DEFAULT NULL,
  `id_subcategoria` int DEFAULT NULL,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text,
  `precio` decimal(10,2) NOT NULL,
  `stock` int DEFAULT '0',
  `marca` varchar(100) DEFAULT NULL,
  `imagen_url` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `refresh_token` (
  `id` int NOT NULL,
  `id_usuario` int NOT NULL,
  `token` varchar(512) NOT NULL,
  `expira` datetime NOT NULL,
  `revocado` tinyint(1) DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `rol` (
  `id_rol` int NOT NULL,
  `nombre_rol` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `staff` (
  `id_usuario` int NOT NULL,
  `descripcion` longtext,
  `sueldo_por_hora` decimal(18,2) DEFAULT NULL,
  `mensualidad_pagada` varchar(20) DEFAULT 'NO',
  `es_profesor` tinyint(1) NOT NULL DEFAULT '1',
  `es_personal` tinyint(1) NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `subcategoria` (
  `id_subcategoria` int NOT NULL,
  `id_categoria` int NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text,
  `activa` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `tour_usuario` (
  `id_usuario` int NOT NULL,
  `rol` varchar(50) NOT NULL,
  `completado` tinyint(1) DEFAULT '0',
  `version` int DEFAULT '1',
  `no_volver_mostrar` tinyint(1) DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `usuario` (
  `id_usuario` int NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `apellido` varchar(50) NOT NULL,
  `cuit_dni` varchar(50) NOT NULL,
  `genero` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `telefono` varchar(50) DEFAULT NULL,
  `domicilio` varchar(150) DEFAULT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `login` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `estado` varchar(50) DEFAULT 'PENDIENTE',
  `fecha_registro` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `usuario_rol` (
  `id_usuario` int NOT NULL,
  `id_rol` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- ÍNDICES
-- --------------------------------------------------------
ALTER TABLE `actividad` ADD PRIMARY KEY (`id_actividad`);
ALTER TABLE `actividad_profesor` ADD PRIMARY KEY (`id_actividad`,`id_profesor`), ADD KEY `id_profesor` (`id_profesor`);
ALTER TABLE `asistencia` ADD PRIMARY KEY (`id_asistencia`), ADD KEY `usuario_id` (`usuario_id`), ADD KEY `actividad_id` (`actividad_id`);
ALTER TABLE `categoria` ADD PRIMARY KEY (`id_categoria`), ADD UNIQUE KEY `nombre` (`nombre`);
ALTER TABLE `chat_ia` ADD PRIMARY KEY (`id`), ADD KEY `id_usuario` (`id_usuario`);
ALTER TABLE `cliente` ADD PRIMARY KEY (`id_usuario`,`id_actividad`), ADD KEY `id_actividad` (`id_actividad`);
ALTER TABLE `configuracion` ADD PRIMARY KEY (`clave`);
ALTER TABLE `detalle_pedido` ADD PRIMARY KEY (`id_detalle`), ADD KEY `id_pedido` (`id_pedido`), ADD KEY `id_producto` (`id_producto`);
ALTER TABLE `notificacion` ADD PRIMARY KEY (`id_notificacion`), ADD KEY `id_usuario` (`id_usuario`);
ALTER TABLE `pedido` ADD PRIMARY KEY (`id_pedido`), ADD KEY `id_usuario` (`id_usuario`);
ALTER TABLE `producto` ADD PRIMARY KEY (`id_producto`), ADD KEY `id_categoria` (`id_categoria`), ADD KEY `id_subcategoria` (`id_subcategoria`);
ALTER TABLE `refresh_token` ADD PRIMARY KEY (`id`), ADD KEY `id_usuario` (`id_usuario`);
ALTER TABLE `rol` ADD PRIMARY KEY (`id_rol`), ADD UNIQUE KEY `nombre_rol` (`nombre_rol`);
ALTER TABLE `staff` ADD PRIMARY KEY (`id_usuario`);
ALTER TABLE `subcategoria` ADD PRIMARY KEY (`id_subcategoria`), ADD KEY `id_categoria` (`id_categoria`);
ALTER TABLE `tour_usuario` ADD PRIMARY KEY (`id_usuario`,`rol`);
ALTER TABLE `usuario` ADD PRIMARY KEY (`id_usuario`), ADD UNIQUE KEY `cuit_dni` (`cuit_dni`), ADD UNIQUE KEY `login` (`login`);
ALTER TABLE `usuario_rol` ADD PRIMARY KEY (`id_usuario`,`id_rol`), ADD KEY `id_rol` (`id_rol`);

-- --------------------------------------------------------
-- AUTO_INCREMENT
-- --------------------------------------------------------
ALTER TABLE `actividad` MODIFY `id_actividad` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `asistencia` MODIFY `id_asistencia` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `categoria` MODIFY `id_categoria` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `chat_ia` MODIFY `id` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `detalle_pedido` MODIFY `id_detalle` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `notificacion` MODIFY `id_notificacion` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `pedido` MODIFY `id_pedido` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `producto` MODIFY `id_producto` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `refresh_token` MODIFY `id` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `rol` MODIFY `id_rol` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `subcategoria` MODIFY `id_subcategoria` int NOT NULL AUTO_INCREMENT;
ALTER TABLE `usuario` MODIFY `id_usuario` int NOT NULL AUTO_INCREMENT;

-- --------------------------------------------------------
-- RESTRICCIONES (FOREIGN KEYS)
-- --------------------------------------------------------
ALTER TABLE `actividad_profesor`
  ADD CONSTRAINT `actividad_profesor_ibfk_1` FOREIGN KEY (`id_actividad`) REFERENCES `actividad` (`id_actividad`) ON DELETE CASCADE,
  ADD CONSTRAINT `actividad_profesor_ibfk_2` FOREIGN KEY (`id_profesor`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

ALTER TABLE `asistencia`
  ADD CONSTRAINT `asistencia_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `asistencia_ibfk_2` FOREIGN KEY (`actividad_id`) REFERENCES `actividad` (`id_actividad`) ON DELETE SET NULL;

ALTER TABLE `chat_ia`
  ADD CONSTRAINT `chat_ia_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

ALTER TABLE `cliente`
  ADD CONSTRAINT `cliente_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `cliente_ibfk_2` FOREIGN KEY (`id_actividad`) REFERENCES `actividad` (`id_actividad`) ON DELETE CASCADE;

ALTER TABLE `detalle_pedido`
  ADD CONSTRAINT `detalle_pedido_ibfk_1` FOREIGN KEY (`id_pedido`) REFERENCES `pedido` (`id_pedido`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_pedido_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`);

ALTER TABLE `notificacion`
  ADD CONSTRAINT `notificacion_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

ALTER TABLE `pedido`
  ADD CONSTRAINT `pedido_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL;

ALTER TABLE `producto`
  ADD CONSTRAINT `producto_ibfk_1` FOREIGN KEY (`id_categoria`) REFERENCES `categoria` (`id_categoria`) ON DELETE SET NULL,
  ADD CONSTRAINT `producto_ibfk_2` FOREIGN KEY (`id_subcategoria`) REFERENCES `subcategoria` (`id_subcategoria`) ON DELETE SET NULL;

ALTER TABLE `refresh_token`
  ADD CONSTRAINT `refresh_token_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

ALTER TABLE `staff`
  ADD CONSTRAINT `staff_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

ALTER TABLE `subcategoria`
  ADD CONSTRAINT `subcategoria_ibfk_1` FOREIGN KEY (`id_categoria`) REFERENCES `categoria` (`id_categoria`) ON DELETE CASCADE;

ALTER TABLE `tour_usuario`
  ADD CONSTRAINT `tour_usuario_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

ALTER TABLE `usuario_rol`
  ADD CONSTRAINT `usuario_rol_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `usuario_rol_ibfk_2` FOREIGN KEY (`id_rol`) REFERENCES `rol` (`id_rol`) ON DELETE CASCADE;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;