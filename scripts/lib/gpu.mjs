/** Sin esto, Playwright dibuja el 3D por software: capturas lentas y medidas falsas. */
export const GPU = ["--enable-gpu", "--ignore-gpu-blocklist", ...(process.platform === "win32" ? ["--use-angle=d3d11"] : [])];
