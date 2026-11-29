import hashlib,json,os,sys,time
root=sys.argv[1] if len(sys.argv)>1 else 'web'
J=os.path.join(root,'juego');files={}
for d,_,fs in os.walk(J):
    for f in fs:
        p=os.path.join(d,f);rel=os.path.relpath(p,J).replace(os.sep,'/')
        if rel.startswith('tex_hd/'):continue
        h=hashlib.sha1(open(p,'rb').read()).hexdigest()[:12]
        files[rel]={'h':h,'s':os.path.getsize(p)}
v=time.strftime('%Y.%m.%d.%H%M',time.gmtime())
json.dump({'v':v,'files':files},open(os.path.join(root,'manifest.json'),'w'),separators=(',',':'))
print('archivos',len(files),'MB',round(sum(x['s'] for x in files.values())/1048576,1),'version',v)
