import sys,time,cv2,numpy as np,ncnn
model,src,dst=sys.argv[1:4]
net=ncnn.Net(); net.opt.num_threads=int(sys.argv[4]) if len(sys.argv)>4 else 4; net.load_param(f'/tmp/w/esr/{model}.param'); net.load_model(f'/tmp/w/esr/{model}.bin')
im=cv2.imread(src); h,w=im.shape[:2]; P=10; T=200; s=4; out=np.zeros((h*s,w*s,3),np.float32); pad=cv2.copyMakeBorder(im,P,P,P,P,cv2.BORDER_REPLICATE); t=time.time()
for y in range(0,h,T):
    for x in range(0,w,T):
        c=pad[y:min(h,y+T)+2*P,x:min(w,x+T)+2*P]; a=np.ascontiguousarray(c[:,:,::-1].transpose(2,0,1).astype(np.float32)/255); ex=net.create_extractor(); ex.input('data',ncnn.Mat(a)); r=np.array(ex.extract('output')[1]).transpose(1,2,0)[:,:,::-1]; r=r[P*s:-P*s,P*s:-P*s]; out[y*s:y*s+r.shape[0],x*s:x*s+r.shape[1]]=r
cv2.imwrite(dst,(out.clip(0,1)*255).astype(np.uint8)); print(model,src[-7:],round(time.time()-t))
