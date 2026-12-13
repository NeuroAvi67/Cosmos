export interface WebGLCapabilitiesReport {
  supported: boolean;
  isSoftwareGl: boolean;
  rendererName: string;
}

let cachedReport: WebGLCapabilitiesReport | null = null;

export function detectWebGLCapabilities(): WebGLCapabilitiesReport {
  if (cachedReport) return cachedReport;
  if (typeof document === 'undefined') {
    return { supported: true, isSoftwareGl: false, rendererName: 'SSR' };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (!gl) {
      cachedReport = { supported: false, isSoftwareGl: false, rendererName: 'Unavailable' };
      return cachedReport;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererName = String(gl.getParameter(param) || 'WebGL');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);

    cachedReport = {
      supported: true,
      isSoftwareGl,
      rendererName,
    };
    return cachedReport;
  } catch {
    cachedReport = { supported: false, isSoftwareGl: false, rendererName: 'Error' };
    return cachedReport;
  }
}
