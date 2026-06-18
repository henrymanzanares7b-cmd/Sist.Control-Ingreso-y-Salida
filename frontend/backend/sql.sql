CREATE DATABASE IF NOT EXISTS control_acceso;
USE control_acceso;

CREATE TABLE empleados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  codigo VARCHAR(20) UNIQUE NOT NULL,
  pin VARCHAR(10) NOT NULL,
  dept VARCHAR(50),
  tipo VARCHAR(50),
  turno VARCHAR(10) DEFAULT '08:00',
  estado ENUM('activo','inactivo') DEFAULT 'activo',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE asistencias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  empId INT NOT NULL,
  fecha DATE NOT NULL,
  tipo ENUM('entrada','salida') NOT NULL,
  hora TIME NOT NULL,
  metodo VARCHAR(20),
  FOREIGN KEY (empId) REFERENCES empleados(id) ON DELETE CASCADE
);

CREATE TABLE permisos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  empId INT NOT NULL,
  inicio DATE NOT NULL,
  fin DATE NOT NULL,
  tipo VARCHAR(50),
  motivo TEXT,
  estado VARCHAR(20) DEFAULT 'Aprobado',
  FOREIGN KEY (empId) REFERENCES empleados(id) ON DELETE CASCADE
);