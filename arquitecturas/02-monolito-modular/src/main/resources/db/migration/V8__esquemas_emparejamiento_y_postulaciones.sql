CREATE SCHEMA IF NOT EXISTS postulaciones;
CREATE SCHEMA IF NOT EXISTS emparejamiento;

ALTER TABLE postulacion SET SCHEMA postulaciones;
ALTER TABLE trabajo SET SCHEMA postulaciones;
ALTER TABLE calificacion SET SCHEMA postulaciones;
ALTER TABLE calificacion_etiqueta SET SCHEMA postulaciones;

ALTER TABLE oferta_guardada SET SCHEMA emparejamiento;
ALTER TABLE bloque_ocupado SET SCHEMA emparejamiento;
ALTER TABLE experiencia SET SCHEMA emparejamiento;