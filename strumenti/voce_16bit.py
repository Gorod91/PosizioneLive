# Salva a 16 bit i pesi di una voce Piper (metà peso, stessa qualità: i calcoli restano a 32 bit). Uso: voce_16bit.py ingresso.onnx uscita.onnx
import sys
import onnx, numpy as np
from onnx import numpy_helper as h,helper,TensorProto as T
m=onnx.load(sys.argv[1]);g=m.graph;new=[];keep=[]
for t in g.initializer:
    if t.data_type==T.FLOAT and np.prod(t.dims)>=256:
        a=h.to_array(t);assert abs(a).max()<6e4
        keep.append(h.from_array(a.astype(np.float16),t.name+'_f16'));new.append(helper.make_node('Cast',[t.name+'_f16'],[t.name],to=T.FLOAT))
    else: keep.append(t)
del g.initializer[:];g.initializer.extend(keep);ns=list(g.node);del g.node[:];g.node.extend(new+ns)
seen={p.key:p.value for p in m.metadata_props}
del m.metadata_props[:]
onnx.helper.set_model_props(m,seen)
onnx.checker.check_model(m);onnx.save(m,sys.argv[2]);print(len(new), 'matrici convertite')
