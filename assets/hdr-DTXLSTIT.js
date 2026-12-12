async function l(r,f){const e=document.createElement("canvas");e.id="hdr-view",e.setAttribute("aria-hidden","true");const n=e.getContext("webgpu"),a=await navigator.gpu.requestAdapter();if(!n?.getConfiguration||!a)throw new Error("HDR unavailable");const t=await a.requestDevice(),d="rgba16float";if(n.configure({device:t,format:d,toneMapping:{mode:"extended"}}),n.getConfiguration()?.toneMapping?.mode!=="extended")throw n.unconfigure(),t.destroy(),new Error("Extended output unavailable");const u=t.createShaderModule({code:`
    @group(0) @binding(0) var photo: texture_2d<f32>;
    @vertex fn vertex(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
      let xy = array(vec2f(-1,-1), vec2f(3,-1), vec2f(-1,3));
      return vec4f(xy[i], 0, 1);
    }
    @fragment fn fragment(@builtin(position) p: vec4f) -> @location(0) vec4f {
      let encoded = textureLoad(photo, vec2i(p.xy), 0).rgb;
      let linear = 4. * encoded * encoded;
      let curved = linear * (1. + linear / 8.) / (1. + .45 * linear);
      return vec4f(select(curved * 12.92, 1.055 * pow(curved, vec3f(1./2.4)) - .055, curved > vec3f(.0031308)), 1);
    }`}),c=t.createRenderPipeline({layout:"auto",vertex:{module:u,entryPoint:"vertex"},fragment:{module:u,entryPoint:"fragment",targets:[{format:d}]}});let i,g;return r.after(e),t.lost.then(()=>{e.isConnected&&f()}),{present(){(!i||e.width!==r.width||e.height!==r.height)&&(i?.destroy(),e.width=r.width,e.height=r.height,i=t.createTexture({size:[e.width,e.height],format:"rgba8unorm",usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),g=t.createBindGroup({layout:c.getBindGroupLayout(0),entries:[{binding:0,resource:i.createView()}]})),t.queue.copyExternalImageToTexture({source:r},{texture:i},[e.width,e.height]);const s=t.createCommandEncoder(),o=s.beginRenderPass({colorAttachments:[{view:n.getCurrentTexture().createView(),loadOp:"clear",storeOp:"store"}]});o.setPipeline(c),o.setBindGroup(0,g),o.draw(3),o.end(),t.queue.submit([s.finish()])},dispose(){e.remove(),n.unconfigure(),t.destroy()}}}export{l as createHDR};
