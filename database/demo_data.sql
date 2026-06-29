-- Contenido Demo para la base de datos `gymcontrol`

-- 1. Seleccionamos la base de datos donde se insertarán los datos
USE `gymcontrol`;

-- 2. Desactivamos las restricciones de claves foráneas temporalmente
SET FOREIGN_KEY_CHECKS=0; 
START TRANSACTION;

-- 3. Inserción de datos

INSERT INTO `actividad` (`id_actividad`, `nombre_actividad`, `descripcion`, `dias`, `horario`, `duracion`, `sueldo_por_hora`, `precio_mensual`, `imagen_url`, `activa`) VALUES
(1, 'Musculación', 'Entrenamiento de fuerza con pesas libres y máquinas. Ideal para ganar masa muscular y fuerza.', 'Lunes a Sábado', '08:00 - 22:00', 0, 0.00, 8000.00, '', 1),
(2, 'CrossFit', 'Entrenamiento funcional de alta intensidad. Combina cardio, fuerza y resistencia.', 'Lunes, Miércoles, Viernes', '07:00 - 08:00 / 18:00 - 19:00', 60, 1500.00, 9000.00, NULL, 1),
(3, 'Yoga', 'Práctica de yoga para flexibilidad, equilibrio y paz mental.', 'Martes y Jueves', '09:00 - 10:30', 90, 1200.00, 7000.00, NULL, 1),
(4, 'Pilates', 'Método de entrenamiento centrado en el core y la postura.', 'Martes y Jueves', '17:00 - 18:00', 60, 1200.00, 7500.00, NULL, 1),
(5, 'Boxeo', 'Entrenamiento completo de boxeo: técnica, sparring y acondicionamiento.', 'Lunes, Miércoles, Viernes', '19:00 - 20:30', 90, 1500.00, 9500.00, '/uploads/activities/1782695874195-213531918.webp', 1),
(6, 'Jiu-Jitsu', 'Arte marcial brasileña. Clases para todos los niveles desde blanco hasta avanzado.', 'Martes, Jueves, Sábado', '18:00 - 19:30', 90, 1500.00, 9500.00, NULL, 1); [cite: 4, 5, 6]

INSERT INTO `actividad_profesor` (`id_actividad`, `id_profesor`) VALUES
(2, 2),
(3, 3),
(4, 3),
(5, 4),
(6, 4); [cite: 8]

INSERT INTO `asistencia` (`id_asistencia`, `usuario_id`, `actividad_id`, `hora_entrada`, `hora_salida`, `estado`, `estado_salida`, `horas`, `observacion`, `fecha_solicitud`) VALUES
(1, 2, NULL, '2026-06-13 07:21:30.832', '2026-06-13 07:22:16.818', 'ADMITIDA', 'REGISTRADA', 0.00, NULL, '2026-06-13 10:21:30'),
(2, 2, NULL, '2026-06-13 07:49:32.812', '2026-06-13 07:51:38.579', 'ADMITIDA', 'REGISTRADA', 0.03, NULL, '2026-06-13 10:49:32'),
(3, 2, NULL, '2026-06-13 07:52:43.368', '2026-06-13 20:14:35.469', 'ADMITIDA', 'REGISTRADA', 12.35, NULL, '2026-06-13 10:52:27'),
(4, 2, NULL, '2026-06-13 07:55:19.919', '2026-06-13 20:13:47.020', 'ADMITIDA', 'REGISTRADA', 12.30, NULL, '2026-06-13 10:55:19'),
(5, 2, NULL, '2026-06-13 20:12:12.252', '2026-06-13 20:12:57.062', 'ADMITIDA', 'REGISTRADA', 0.00, NULL, '2026-06-13 23:11:58'),
(6, 5, NULL, '2026-06-13 20:22:18.619', NULL, 'ADMITIDA', NULL, NULL, NULL, '2026-06-13 23:21:30'),
(7, 5, NULL, '2026-06-17 18:34:59.041', NULL, 'ADMITIDA', NULL, NULL, NULL, '2026-06-17 21:34:43'),
(8, 5, NULL, '2026-06-17 19:45:18.085', NULL, 'ADMITIDA', NULL, NULL, NULL, '2026-06-17 22:45:03'),
(9, 6, NULL, '2026-06-17 23:19:24.890', NULL, 'ADMITIDA', NULL, NULL, NULL, '2026-06-18 02:19:24'),
(10, 7, NULL, '2026-06-17 23:21:57.774', NULL, 'ADMITIDA', NULL, NULL, NULL, '2026-06-18 02:21:36'),
(11, 8, NULL, '2026-06-24 23:37:00.656', '2026-06-24 23:37:13.087', 'ADMITIDA', 'REGISTRADA', 0.00, NULL, '2026-06-25 02:37:00'),
(12, 5, NULL, '2026-06-25 05:28:47.470', NULL, 'ADMITIDA', NULL, NULL, 'Bien', '2026-06-25 08:28:17'),
(13, 6, NULL, '2026-06-27 01:13:08.668', NULL, 'ADMITIDA', NULL, NULL, NULL, '2026-06-27 04:13:08'),
(14, 6, NULL, '2026-06-27 01:20:15.535', '2026-06-27 01:20:31.138', 'ADMITIDA', 'REGISTRADA', 0.00, NULL, '2026-06-27 04:20:02'); [cite: 10, 11]

INSERT INTO `categoria` (`id_categoria`, `nombre`, `descripcion`, `imagen_url`, `activa`, `fecha_creacion`) VALUES
(1, 'Proteínas', 'Suplementos proteicos para recuperación y crecimiento muscular', NULL, 1, '2026-06-11 21:31:05'),
(2, 'Pre-Entreno', 'Energizantes y estimulantes para maximizar el rendimiento', NULL, 1, '2026-06-11 21:31:05'),
(3, 'Vitaminas y Minerales', 'Suplementos esenciales para la salud y el rendimiento', NULL, 1, '2026-06-11 21:31:05'),
(4, 'Equipamiento', 'Accesorios y equipamiento para el entrenamiento', NULL, 1, '2026-06-11 21:31:05'),
(5, 'Artes Marciales', 'Equipamiento específico para boxeo, jiu-jitsu y artes marciales', '/uploads/categories/1782698197238-483784835.webp', 1, '2026-06-11 21:31:05'),
(6, 'Ropa Deportiva', 'Indumentaria técnica para entrenamiento', NULL, 1, '2026-06-11 21:31:05'); [cite: 13]

INSERT INTO `chat_ia` (`id`, `id_usuario`, `rol`, `contenido`, `fecha`) VALUES
(1, 5, 'user', 'hola', '2026-06-24 17:22:59'),
(2, 5, 'assistant', '⚠️ No hubo respuesta', '2026-06-24 17:23:00'); [cite: 15]

INSERT INTO `cliente` (`id_usuario`, `id_actividad`, `fecha_inscripcion`, `pago_mensual`, `fecha_vencimiento`, `aptitud_fisica`, `fecha_vencimiento_apto`) VALUES
(5, 2, '2026-06-25 04:04:21', 'SI', '2026-07-25', 'APTO', NULL),
(5, 6, '2026-06-25 04:41:25', 'SI', '2026-07-25', 'APTO', NULL); [cite: 17]

INSERT INTO `configuracion` (`clave`, `valor`) VALUES
('domicilio_gym', 'Teodoro García 3899'),
('email_gym', 'gym@gym.com'),
('facebook', ''),
('instagram', ''),
('logo_claro', ''),
('logo_oscuro', ''),
('nombre_gimnasio', 'GymControl'),
('telefono_gym', ''),
('tienda_activa', '1'),
('tour_version', '1'),
('whatsapp', '541100000000'); [cite: 19]

INSERT INTO `detalle_pedido` (`id_detalle`, `id_pedido`, `id_producto`, `cantidad`, `precio_unitario`) VALUES
(1, 1, 6, 1, 15000.00),
(2, 2, 13, 1, 22000.00),
(3, 3, 9, 1, 8500.00),
(4, 3, 10, 1, 12000.00),
(5, 4, 5, 1, 22000.00),
(6, 5, 6, 1, 15000.00),
(7, 6, 6, 1, 15000.00),
(8, 7, 4, 1, 18000.00),
(9, 8, 13, 1, 22000.00); [cite: 21]

INSERT INTO `notificacion` (`id_notificacion`, `id_usuario`, `mensaje`, `tipo`, `leida`, `fecha`) VALUES
(1, 2, 'Tu salida fue registrada ✅', 'ASISTENCIA', 1, '2026-06-13 10:22:31'),
(2, 2, 'Tu salida fue registrada ✅', 'ASISTENCIA', 1, '2026-06-13 10:51:53'),
(3, 2, 'Tu entrada fue admitida ✅', 'ASISTENCIA', 1, '2026-06-13 10:52:43'),
(4, 2, 'Tu entrada fue admitida ✅', 'ASISTENCIA', 1, '2026-06-13 23:12:12'),
(5, 2, 'Tu salida fue registrada ✅', 'ASISTENCIA', 1, '2026-06-13 23:13:07'),
(6, 2, 'Tu salida fue registrada ✅', 'ASISTENCIA', 1, '2026-06-13 23:14:00'),
(7, 2, 'Tu salida fue registrada ✅', 'ASISTENCIA', 0, '2026-06-13 23:22:17'),
(8, 5, 'Tu entrada fue admitida ✅', 'ASISTENCIA', 1, '2026-06-13 23:22:18'),
(9, 5, 'Tu entrada fue admitida ✅', 'ASISTENCIA', 1, '2026-06-17 21:34:59'),
(10, 5, 'Tu entrada fue admitida ✅', 'ASISTENCIA', 1, '2026-06-17 22:45:18'),
(11, 7, 'Tu entrada fue admitida ✅', 'ASISTENCIA', 1, '2026-06-18 02:21:57'); [cite: 23, 24]

INSERT INTO `pedido` (`id_pedido`, `id_usuario`, `fecha_pedido`, `total`, `estado`, `metodo_pago`, `nombre_comprador`, `email_comprador`) VALUES
(1, 2, '2026-06-13 10:28:03', 15000.00, 'Pendiente', 'Efectivo', 'Bruno Díaz', 'bruno@gym.com'),
(2, 5, '2026-06-13 23:20:50', 22000.00, 'Pendiente', 'Efectivo', 'Juan Perez', 'juan@perez.com'),
(3, 5, '2026-06-17 22:46:16', 20500.00, 'Pendiente', 'Efectivo', 'Juan Perez', 'juan@perez.com'),
(4, 7, '2026-06-17 23:44:53', 22000.00, 'Pendiente', 'Tarjeta de crédito', 'Silvia López', 'silvia@gym.com'),
(5, 5, '2026-06-24 17:24:34', 15000.00, 'Pendiente', 'Efectivo', 'Juan Perez', 'juan@gym.com'),
(6, 5, '2026-06-24 23:54:02', 15000.00, 'Pendiente', 'Efectivo', 'Juan Perez', 'juan@gym.com'),
(7, 5, '2026-06-25 09:22:17', 18000.00, 'Aprobado', 'Efectivo', 'Juan Perez', 'juan@gym.com'),
(8, 2, '2026-06-29 02:48:36', 22000.00, 'Aprobado', 'Efectivo', 'Bruno Díaz', 'bruno@gym.com'); [cite: 26]

INSERT INTO `producto` (`id_producto`, `id_categoria`, `id_subcategoria`, `nombre`, `descripcion`, `precio`, `stock`, `marca`, `imagen_url`, `activo`) VALUES
(1, 1, NULL, 'Whey Protein Gold Standard 2kg', 'Proteína de suero de alta calidad, 24g proteína por porción. Sabor chocolate.', 45000.00, 50, 'Optimum Nutrition', NULL, 1),
(2, 1, NULL, 'Whey Isolate Zero 1.5kg', 'Proteína isolada sin lactosa, sin gluten. 27g proteína por porción.', 52000.00, 30, 'HSN', NULL, 1),
(3, 1, NULL, 'Proteína Vegana Pea Protein 1kg', 'Proteína de guisante 100% vegetal. 21g proteína por porción.', 38000.00, 25, 'Myprotein', NULL, 1),
(4, 2, NULL, 'Creatina Monohidrato 500g', 'Creatina pura micronizada. Aumenta la fuerza y potencia muscular.', 18000.00, 59, 'HSN', NULL, 1),
(5, 2, NULL, 'Pre-Workout Extreme', 'Energizante pre-entrenamiento con cafeína, beta-alanina y citrulina.', 22000.00, 39, 'Scitec', NULL, 1),
(6, 2, NULL, 'BCAA 2:1:1 300g', 'Aminoácidos ramificados para recuperación y reducción del catabolismo.', 15000.00, 42, 'Myprotein', NULL, 1),
(7, 3, NULL, 'Omega 3 1000mg x90', 'Ácidos grasos esenciales para salud cardiovascular y articular.', 12000.00, 80, 'Solgar', NULL, 1),
(8, 3, NULL, 'Multivitamínico Deportivo', 'Complejo vitamínico-mineral específico para deportistas.', 14000.00, 55, 'NOW Foods', NULL, 1),
(9, 4, NULL, 'Guantes de Entrenamiento Cuero', 'Guantes de cuero genuino para pesas. Tallas S/M/L/XL.', 8500.00, 34, 'Everlast', NULL, 1),
(10, 4, NULL, 'Cinturón Lumbar Neopreno', 'Soporte lumbar para levantamiento de pesas. Regulable.', 12000.00, 19, 'RDX', NULL, 1),
(11, 4, NULL, 'Shaker Proteínas 750ml', 'Vaso mezclador con resorte anti-grumos. BPA free.', 3500.00, 100, 'GymControl', NULL, 1),
(12, 5, NULL, 'Guantes de Boxeo 16oz', 'Guantes de boxeo de cuero sintético. Ideal para sparring y bolsa.', 18000.00, 25, 'Everlast', NULL, 1),
(13, 5, NULL, 'Casco Boxeo con Mentón', 'Casco protector integral con protección de mentón y pómulos.', 22000.00, 13, 'RDX', '/uploads/products/1782701269787-786732029.webp', 1),
(14, 5, NULL, 'Kimono Jiu-Jitsu A2', 'Gi de algodón pesado 550gsm. Blanco, talla A2.', 35000.00, 12, 'Tatami', NULL, 1),
(15, 5, NULL, 'Protector Bucal', 'Protector dental moldeable con estuche.', 2500.00, 60, 'Venum', NULL, 1),
(16, 6, NULL, 'Remera Dry-Fit Entrenamiento', 'Remera técnica transpirable. Tallas S/M/L/XL.', 7500.00, 70, 'GymControl', NULL, 1),
(17, 6, NULL, 'Short Entrenamiento', 'Short deportivo con bolsillos. Tallas S/M/L/XL.', 9000.00, 50, 'GymControl', NULL, 1); [cite: 28, 29, 30, 31]

INSERT INTO `refresh_token` (`id`, `id_usuario`, `token`, `expira`, `revocado`) VALUES
(1, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibG9naW4iOiJhZG1pbiIsIm5vbWJyZSI6IkFkbWluIiwicm9sZXMiOlsiQURNSU5JU1RSQURPUiJdLCJpYXQiOjE3ODEzNDI0MTQsImV4cCI6MTc4MTk0NzIxNH0.v_w3Y9gZyzSN_fWm4QuXxDf5Gg7nboUgyM_jzQ_tLZE', '2026-06-20 06:20:14', 1),
(2, 2, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibG9naW4iOiJicnVub19wcm9mIiwibm9tYnJlIjoiQnJ1bm8iLCJyb2xlcyI6WyJTVEFGRiJdLCJpYXQiOjE3ODEzNDU5MTgsImV4cCI6MTc4MTk1MDcxOH0.pb54_NRh2zNJ8hAIBnRu4Mz52aVDr8EX31W_e3tQ2jg', '2026-06-20 07:18:39', 1),
(3, 2, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibG9naW4iOiJicnVub19wcm9mIiwibm9tYnJlIjoiQnJ1bm8iLCJyb2xlcyI6WyJTVEFGRiIsIkNMSUVOVEUiXSwiaWF0IjoxNzgxMzQ2NzI1LCJleHAiOjE3ODE5NTE1MjV9.yPgb9YDNfND2DLtQxkBUS-6MhpdDsQBDgUS2ugqdWGE', '2026-06-20 07:32:06', 1),
(4, 2, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibG9naW4iOiJicnVub19wcm9mIiwibm9tYnJlIjoiQnJ1bm8iLCJyb2xlcyI6WyJTVEFGRiIsIkNMSUVOVEUiXSwiaWF0IjoxNzgxMzQ4MzU4LCJleHAiOjE3ODE5NTMxNTh9.4extCR-H9DK-ht5rr57Au8IR8mSeurV8W50fmqIqDqY', '2026-06-20 07:59:19', 1),
(5, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibG9naW4iOiJhZG1pbiIsIm5vbWJyZSI6IkFkbWluIiwicm9sZXMiOlsiQURNSU5JU1RSQURPUiJdLCJpYXQiOjE3ODEzOTIwNjAsImV4cCI6MTc4MTk5Njg2MH0.473UniFtCzd81ioNWFLNs-fauYy4S1hLorBLUKLY3CA', '2026-06-20 20:07:41', 1),
(6, 2, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibG9naW4iOiJicnVub19wcm9mIiwibm9tYnJlIjoiQnJ1bm8iLCJyb2xlcyI6WyJTVEFGRiIsIkNMSUVOVEUiXSwiaWF0IjoxNzgxMzkyMjk2LCJleHAiOjE3ODE5OTcwOTZ9.733rz4jSrAe9WLQJFw5G4SkRYVaz0WSxIC3-xoj4xD0', '2026-06-20 20:11:36', 1),
(7, 5, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwibG9naW4iOiJqdWFuX2NsaWVudGUiLCJub21icmUiOiJKdWFuIiwicm9sZXMiOltdLCJpYXQiOjE3ODEzOTI2MzMsImV4cCI6MTc4MTk5NzQzM30.ZW7NBLVtMzA7L5c522cCj2phu63eWo9MqnlSusz5sfE', '2026-06-20 20:17:14', 1),
(8, 5, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwibG9naW4iOiJqdWFuX2NsaWVudGUiLCJub21icmUiOiJKdWFuIiwicm9sZXMiOlsiQ0xJRU5URSJdLCJpYXQiOjE3ODEzOTI3MjAsImV4cCI6MTc4MTk5NzUyMH0.982T7CdevqSZkYq20qdkz74IjCKZCfVpDe07437swKg', '2026-06-20 20:18:41', 1),
(9, 5, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwibG9naW4iOiJqdWFuX2NsaWVudGUiLCJub21icmUiOiJKdWFuIiwicm9sZXMiOlsiQ0xJRU5URSJdLCJpYXQiOjE3ODE3MzY2MDUsImV4cCI6MTc4MjM0MTQwNX0.LRXiJmTmXOcgm2dS8MGQlpmvRoZpql0g1wCFXzXOVDw', '2026-06-24 19:50:05', 1),
(10, 5, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwibG9naW4iOiJqdWFuX2NsaWVudGUiLCJub21icmUiOiJKdWFuIiwicm9sZXMiOlsiQ0xJRU5URSJdLCJpYXQiOjE3ODE3MzY4OTksImV4cCI6MTc4MjM0MTY5OX0.HNK9RpgFjWen4JETlPj2EXLMHTVDWPOP4z9elzLxygE', '2026-06-24 19:55:00', 1),
(11, 6, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NiwibG9naW4iOiJqb3NlX2NsaWVudGUiLCJub21icmUiOiJKb3NlIiwicm9sZXMiOlsiQ0xJRU5URSJdLCJpYXQiOjE3ODE3MzY5MjEsImV4cCI6MTc4MjM0MTcyMX0.dD66TZHwGY9TZPkd2L-R4ogziMNxPgvhjXKA2tW2aks', '2026-06-24 19:55:22', 1),
(12, 7, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywibG9naW4iOiJzaWx2aWFfY2xpZW50ZSIsIm5vbWJyZSI6IlNpbHZpYSIsInJvbGVzIjpbIkNMSUVOVEUiXSwiaWF0IjoxNzgxNzM4MzUxLCJleHAiOjE3ODIzNDMxNTF9.62RUtrIksGlOLKzOY43W1AVW7owXT0DDJ-ARgpw4xoI', '2026-06-24 20:19:11', 1),
(13, 5, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwibG9naW4iOiJqdWFuX2NsaWVudGUiLCJub21icmUiOiJKdWFuIiwicm9sZXMiOlsiU1RBRkYiLCJDTElFTlRFIl0sImlhdCI6MTc4MjAzNTQzNiwiZXhwIjoxNzgyNjQwMjM2fQ.9se4NZgkxtoRQjP6zrdjwyvUuJV7kDt5s5Ea4dDlijA', '2026-06-28 06:50:36', 1),
(14, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibG9naW4iOiJhZG1pbiIsIm5vbWJyZSI6IkFkbWluIiwicm9sZXMiOlsiQURNSU5JU1RSQURPUiJdLCJpYXQiOjE3ODIxMDA0NDcsImV4cCI6MTc4MjcwNTI0N30.yEDozB48-Hv8lcpQ6hnBXsM4oLc7npO2GJjgAUa8WRk', '2026-06-29 00:54:07', 1),
(15, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibG9naW4iOiJhZG1pbiIsIm5vbWJyZSI6IkFkbWluIiwicm9sZXMiOlsiQURNSU5JU1RSQURPUiJdLCJpYXQiOjE3ODIzMjA0NDgsImV4cCI6MTc4MjkyNTI0OH0.Mfh4UZPe3jIOhdUxWufIhbSMeztcxeslA6UhtfxIauM', '2026-07-01 14:00:48', 1),
(16, 5, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwibG9naW4iOiJqdWFuX2NsaWVudGUiLCJub21icmUiOiJKdWFuIiwicm9sZXMiOlsiU1RBRkYiLCJDTElFTlRFIl0sImlhdCI6MTc4MjMyMTYxNywiZXhwIjoxNzgyOTI2NDE3fQ.8CbqZKp5YNk5wyXzRzC5_p9RhMPi2viUGuZ1kOAv2vg', '2026-07-01 14:20:18', 1),
(17, 5, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwibG9naW4iOiJqdWFuX2NsaWVudGUiLCJub21icmUiOiJKdWFuIiwicm9sZXMiOlsiU1RBRkYiLCJDTElFTlRFIl0sImlhdCI6MTc4MjMyNTU2NSwiZXhwIjoxNzgyOTMwMzY1fQ.ya3Ojw1b3lrQvlgOKH3zVzAkWSh40iEKJni3IId0jhs', '2026-07-01 15:26:06', 0),
(18, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibG9naW4iOiJhZG1pbiIsIm5vbWJyZSI6IkFkbWluIiwicm9sZXMiOlsiQURNSU5JU1RSQURPUiJdLCJpYXQiOjE3ODIzNTExOTMsImV4cCI6MTc4Mjk1NTk5M30.gywvz-KMfnaSFYQqpjKD6jtkm5sNtETA8_17m0svC4Q', '2026-07-01 22:33:14', 1),
(19, 5, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwibG9naW4iOiJqdWFuX2NsaWVudGUiLCJub21icmUiOiJKdWFuIiwicm9sZXMiOlsiU1RBRkYiLCJDTElFTlRFIl0sImlhdCI6MTc4MjUwMzU1MiwiZXhwIjoxNzgzMTA4MzUyfQ.SNkCaKlUgYoLQf6CaxmwdzQhJqOP2VNOHDxN34PLaG0', '2026-07-03 16:52:32', 1),
(20, 2, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibG9naW4iOiJicnVub19wcm9mIiwibm9tYnJlIjoiQnJ1bm8iLCJyb2xlcyI6WyJTVEFGRiIsIkNMSUVOVEUiXSwiaWF0IjoxNzgyNTA3Mjc5LCJleHAiOjE3ODMxMTIwNzl9.gfMuByHvKefh-qUkObM8Wkb3PER2fLAILM4qOblV20E', '2026-07-03 17:54:40', 1),
(21, 2, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibG9naW4iOiJicnVub19wcm9mIiwibm9tYnJlIjoiQnJ1bm8iLCJyb2xlcyI6WyJTVEFGRiIsIkNMSUVOVEUiXSwiaWF0IjoxNzgyNjM1MTc4LCJleHAiOjE3ODMyMzk5Nzh9.dj6wPvbRMvG4HUR6ZXn07Khbw1qokkmpmW226SbaZ_c', '2026-07-05 05:26:18', 1),
(22, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibG9naW4iOiJhZG1pbiIsIm5vbWJyZSI6IkFkbWluIiwicm9sZXMiOlsiQURNSU5JU1RSQURPUiJdLCJpYXQiOjE3ODI2NjI2NjYsImV4cCI6MTc4MzI2NzQ2Nn0.r5Y51_hd8092F83Z7seRNjjI21aE85cFey5asjx2c6k', '2026-07-05 13:04:26', 0),
(23, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibG9naW4iOiJhZG1pbiIsIm5vbWJyZSI6IkFkbWluIiwicm9sZXMiOlsiQURNSU5JU1RSQURPUiJdLCJpYXQiOjE3ODI2NjI2ODgsImV4cCI6MTc4MzI2NzQ4OH0.GHA7L3rDWqa08MGES58yoxmhd6J19J-LgY1DCdGQ0Dk', '2026-07-05 13:04:48', 0),
(24, 2, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibG9naW4iOiJicnVub19wcm9mIiwibm9tYnJlIjoiQnJ1bm8iLCJyb2xlcyI6WyJTVEFGRiIsIkNMSUVOVEUiXSwiaWF0IjoxNzgyNjYyNzM3LCJleHAiOjE3ODMyNjc1Mzd9.hSPqLiqXh4I1tcwaK9ZfW065WEYsgOOLaqKhEzj9kfs', '2026-07-05 13:05:38', 0); [cite: 33, 34]

INSERT INTO `rol` (`id_rol`, `nombre_rol`) VALUES
(1, 'ADMINISTRADOR'),
(3, 'CLIENTE'),
(2, 'STAFF'); [cite: 36]

INSERT INTO `staff` (`id_usuario`, `descripcion`, `sueldo_por_hora`, `mensualidad_pagada`, `es_profesor`, `es_personal`) VALUES
(2, 'Instructor de musculación y CrossFit con 10 años de experiencia. Especialista en hipertrofia y rendimiento atlético.', 1500.00, 'NO', 1, 0),
(3, 'Profesora de yoga y pilates certificada. Especialista en mindfulness y acondicionamiento físico funcional.', 1500.00, 'NO', 1, 0),
(4, 'Entrenador de artes marciales: boxeo, jiu-jitsu y kickboxing. Campeón provincial 2019.', 1500.00, 'NO', 1, 0),
(5, '', NULL, 'NO', 1, 0); [cite: 38]

INSERT INTO `subcategoria` (`id_subcategoria`, `id_categoria`, `nombre`, `descripcion`, `activa`) VALUES
(1, 1, 'Whey Protein', NULL, 1),
(2, 1, 'Proteína Vegana', NULL, 1),
(3, 2, 'Creatina', NULL, 1),
(4, 2, 'BCAA', NULL, 1),
(5, 5, 'Guantes', NULL, 1),
(6, 5, 'Protectores', NULL, 1),
(7, 5, 'Kimono / Gi', NULL, 1); [cite: 40]

INSERT INTO `tour_usuario` (`id_usuario`, `rol`, `completado`, `version`, `no_volver_mostrar`) VALUES
(1, 'ADMINISTRADOR', 1, 1, 0),
(2, 'STAFF', 1, 1, 1),
(5, 'STAFF', 1, 1, 1); [cite: 42]

INSERT INTO `usuario` (`id_usuario`, `nombre`, `apellido`, `cuit_dni`, `genero`, `email`, `telefono`, `domicilio`, `foto`, `login`, `password`, `estado`, `fecha_registro`) VALUES
(1, 'Admin', 'Sistema', '00000000', NULL, 'admin@gymcontrol.com', '', '', '/uploads/profiles/1782531487588-374521875.webp', 'admin', '$2a$10$dbOzlsaPdcdqgdQsMrmyw.XTU8s7QuzjfnAn9MjrOGwNfuOFTZ0wW', 'ACTIVO', '2026-06-11 21:31:03'),
(2, 'Bruno', 'Díaz', '20304050', NULL, 'bruno@gym.com', '', '', '/uploads/profiles/1782635664864-660869971.webp', 'bruno_prof', '$2a$10$d7wZgSFQnMN17GELUnHHZuzX2rvHG6LIWFU48ZlQS8xHw6BEPyzNS', 'ACTIVO', '2026-06-11 21:31:03'),
(3, 'Laura', 'Gomez', '30405060', NULL, 'laura@gym.com', NULL, NULL, NULL, 'laura_prof', '$2a$10$Q.aZdKP4cAM9Z3feiaUsFuHeaPr9feUlNYnWEmqrV7uEKNxMS/4RK', 'ACTIVO', '2026-06-11 21:31:03'),
(4, 'Diego', 'Ruiz', '40506070', NULL, 'diego@gym.com', NULL, NULL, NULL, 'diego_prof', '$2a$10$wiffI9ZSg7jAhLnsCol97ucxoB9q4NQ4U/sdLa1oQ0I1kIJ5YAc9C', 'ACTIVO', '2026-06-11 21:31:03'),
(5, 'Juan', 'Perez', '11111111', 'Masculino', 'juan@perez.com', '', '', '/uploads/1782325682587-745220945.webp', 'juan_cliente', '$2a$10$UYb9fR/YLbuUVaESxXE0OeeBLyYHTW5gxPq8YiQq3gTA/hWBbUCqe', 'ACTIVO', '2026-06-13 23:16:42'),
(6, 'Jose', 'Garcia', '00000001', 'Masculino', 'jose@gym.com', NULL, NULL, NULL, 'jose_cliente', '$2a$10$V56hruQK9l/DUhlk6skdOO2njPRtzuYT.wv0QBovSEnh6o2BNACpu', 'ACTIVO', '2026-06-17 22:49:18'),
(7, 'Silvia', 'López', '00000002', 'Femenino', 'silvia@gym.com', '', '', NULL, 'silvia_cliente', '$2a$10$wNMln9pXa8t1Nb9rLv3x6uGWUG2wK3o6sqROKKxmJ2m47p9zPZPoa', 'ACTIVO', '2026-06-17 23:17:44'),
(8, 'Julio', 'Herrera', '00000003', 'Masculino', 'julio@gym.com', '1111111111', NULL, NULL, 'julio_cliente', '$2a$10$IHZ4xDXJvG.DBEaRSDGvXO1Fc2W5.U9ckbXvCts/.bPzIbjBb01Qe', 'ACTIVO', '2026-06-24 17:28:00'); [cite: 44, 45]

INSERT INTO `usuario_rol` (`id_usuario`, `id_rol`) VALUES
(1, 1),
(2, 2),
(3, 2),
(4, 2),
(5, 2),
(2, 3),
(5, 3),
(6, 3),
(7, 3),
(8, 3); [cite: 47]

COMMIT;

-- 4. Reactivamos las restricciones de claves foráneas
SET FOREIGN_KEY_CHECKS=1;