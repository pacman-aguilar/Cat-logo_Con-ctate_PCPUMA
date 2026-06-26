const API_URL =
  "https://script.google.com/macros/s/AKfycbxypNKEFcwrgZKrCUJgeD1yG5S3VVVT7NnjM0wjanw72YcOs3_GEcofpZDCVHJvMpJ1/exec";

export const obtenerDatosPuma = async () => {
  try {
    const respuesta = await fetch(API_URL);
    if (!respuesta.ok) throw new Error("Error en la respuesta del servidor");
    return await respuesta.json();
  } catch (error) {
    console.error("Hubo un problema al conectar con la base de datos:", error);
    return null;
  }
};

export const guardarEventoPuma = async (datosFormulario) => {
  try {
    const respuesta = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(datosFormulario),
    });

    const resultado = await respuesta.json();
    return resultado;
  } catch (error) {
    console.error("Error al guardar el evento:", error);
    return { estatus: "error" };
  }
};
