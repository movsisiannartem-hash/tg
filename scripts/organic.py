"""Blender 5.2: procedural Organic sculpture, baked deformation and studio reflections."""
from pathlib import Path
import sys
import bpy
import numpy as np
from math import pi, cos, sin, exp

out = Path.cwd() / 'private' / 'blender'
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = 36
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 3
sc.cycles.use_adaptive_sampling = False
sc.cycles.seed = 13
sc.render.resolution_x = sc.render.resolution_y = 512
sc.render.resolution_percentage = 100
sc.render.fps = 60
sc.frame_start, sc.frame_end = 1, 84
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGB'
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.use_persistent_data = True
bpy.ops.object.camera_add(location=(0, 0, 12))
sc.camera = bpy.context.object
sc.camera.data.type = 'ORTHO'
sc.camera.data.ortho_scale = 5

# Large diffusion panels and flags reflected by polished metal. Camera rays see black.
sc.view_settings.exposure=-1.65
sc.render.dither_intensity=0
world = bpy.data.worlds.new("Silver studio")
sc.world = world
world.use_nodes = True
nodes, link = world.node_tree.nodes, world.node_tree.links.new
sky = nodes.new("ShaderNodeTexEnvironment")
im = bpy.data.images.new("Strip lights", width=1024, height=512, float_buffer=True)
a, b = np.meshgrid(np.linspace(pi,-pi,1024),np.linspace(-pi/2,pi/2,512))
x,y,z = np.cos(a)*np.cos(b), np.sin(a)*np.cos(b),np.sin(b)
def strip(d,w):
    return np.exp(-(d/w)**2)
l = (.07 + .22*(y+1)+.52*(1-z)*.5 + 7*strip(y-.53+.22*x-.18*z,.17)
    + 2.1*strip(y+.76+.25*x,.17) + 1.8*strip(x-.72+.26*z,.10)
    + 2.8*strip(x+.8+.12*y,.16) + 2.4*strip(z+.83,.11))
im.pixels.foreach_set(np.stack([l*.97,l,l*1.04,np.ones_like(l)],axis=-1).astype('f').ravel())
im.pack()
sky.image=im
path=nodes.new("ShaderNodeLightPath")
mix=nodes.new("ShaderNodeMixRGB")
mix.inputs[2].default_value=(0,0,0,1)
link(path.outputs[0],mix.inputs[0])
link(sky.outputs[0],mix.inputs[1])
link(mix.outputs[0],nodes['Background'].inputs[0])
mapping=nodes.new('ShaderNodeMapping')
link(nodes.new("ShaderNodeTexCoord").outputs['Generated'],mapping.inputs[0])
link(mapping.outputs[0],sky.inputs[0])
mapping.inputs["Rotation"].default_value.x=.19
for f,angle in [(1,-.38),(44,-.15),(74,.09),(84,.10)]:
    mapping.inputs['Rotation'].default_value.z=angle
    mapping.inputs['Rotation'].keyframe_insert('default_value',frame=f)
silver=bpy.data.materials.new('Palladium')
silver.use_nodes=True
bs=silver.node_tree.nodes.get('Principled BSDF')
bs.inputs['Base Color'].default_value=(.85,.86,.88,1)
bs.inputs['Metallic'].default_value=1
bs.inputs['Roughness'].default_value=.095

# A continuous graduated softbox for the spherical seed. Crossed
# strip lights on a mirror sphere previously resembled a window grid.
seed = bpy.data.materials.new("Satin silver")
seed.use_nodes = True
nodes, link = seed.node_tree.nodes, seed.node_tree.links.new
normal = nodes.new("ShaderNodeNewGeometry").outputs["Normal"]
dot = nodes.new("ShaderNodeVectorMath")
dot.operation = "DOT_PRODUCT"
dot.inputs[1].default_value = (-.37, .82, .44)
link(normal, dot.inputs[0])
levels = nodes.new("ShaderNodeMapRange")
levels.inputs["From Min"].default_value = -1
link(dot.outputs["Value"], levels.inputs[0])
ramp = nodes.new("ShaderNodeValToRGB")
colors = ramp.color_ramp
colors.interpolation = 'B_SPLINE'
colors.elements.remove(colors.elements[1])
for k, (at, v) in enumerate([(0,3.8),(.2,2),(.4,.1),(.52,.025),(.63,.35),(.79,4),(.9,13),(1,1.1)]):
    point = colors.elements.new(at) if k else colors.elements[0]
    point.color = (v*.96,v,v*1.04,1)
link(levels.outputs[0], ramp.inputs[0])
axis = nodes.new("ShaderNodeSeparateXYZ")
link(normal, axis.inputs[0])
edge = nodes.new("ShaderNodeMath")
edge.operation = "SUBTRACT"
edge.inputs[0].default_value = 1
link(axis.outputs[2],edge.inputs[1])
rim = nodes.new("ShaderNodeMath")
rim.operation = "POWER"
rim.inputs[1].default_value = 3.5
link(edge.outputs[0],rim.inputs[0])
add = nodes.new("ShaderNodeMixRGB")
add.blend_type = "ADD"
add.inputs[2].default_value=(5,5,5,1)
link(rim.outputs[0],add.inputs[0])
link(ramp.outputs[0],add.inputs[1])
light = nodes.new("ShaderNodeEmission")
link(add.outputs[0],light.inputs[0])
link(light.outputs[0],nodes.get("Material Output").inputs[0])

def ease(t):
    t=min(1,max(0,t))
    return t*t*(3-2*t)
def cubic(p,t):
    v=1-t
    return p[0]*v**3+3*p[1]*t*v*v+3*p[2]*v*t*t+p[3]*t**3
def curve(coords,u):
    n=(len(coords)-1)//3
    k=min(n-1,int(u*n))
    return cubic(coords[k*3:k*3+4],u*n-k)

# Cross-sections in the orthographic master, root to tip. A raised vein
# runs down each folded blade. The seed and stem share a continuous skin.
profiles=[
np.array([[(257,281),(218,253),(218,201),(135,206),(80,210),(36,258),(27,315)],
[(257,281),(207,251),(167,234),(124,241),(73,249),(32,292),(27,315)],
[(257,282),(208,268),(206,295),(152,300),(101,303),(42,279),(27,315)]]),
np.array([[(259,282),(286,235),(241,174),(305,100),(363,39),(453,78),(472,34)],
[(259,282),(282,206),(301,183),(351,145),(407,104),(455,102),(472,34)],
[(260,282),(291,192),(322,256),(401,198),(455,159),(492,86),(472,34)]])]
def pose(t):
    rise=ease((t-.015)/.52)
    drop= -178*(1-ease((t-.03)/.73))
    root=435+drop
    r=30.5+8*(1-ease(t/.65))
    latitude=pi-.001-.46*ease(rise/.3)
    def stalk(u):
        return 248+rise*(11*u+10*sin(2*pi*u-pi)*sin(pi*u)**.6),root+r*cos(latitude)-(153+r*cos(latitude))*rise*u
    jx,jy=stalk(.931)
    def stem(u,v):
        if u<.56:
            theta=.001+u/.56*latitude
            cx,cy=248,root+r*cos(theta)
            rad=r*sin(theta)
        else:
            p=(u-.56)/.44
            cx,cy=stalk(p)
            rad=(1-ease(p*7))*r*sin(latitude)+ease(p*7)*(7.8+3*exp(-p*13)+2.5*p**8)*(.85+.15*rise)
            rad*=max(.01,(1-ease((p-.9)/.1))**.5)*ease(rise/.075)
        return cx+rad*cos(v),cy,rad*sin(v)
    def leaf(i):
        start=.22 if i else .31
        growth=ease((t-start)/(.66 if i else .65))
        sign=1 if i else -1
        def blade(u,v):
            top,mid,base=(curve(p,u) for p in profiles[i])
            k=cos(v)
            q=mid+abs(k)*((base if k>0 else top)-mid)
            unfurl=ease((t-start-.14*u)/.63)
            w=.12+.88*unfurl
            delta=(q[1]-mid[1])*w
            fold=sign*(1-unfurl)*1.12
            vein=exp(-((k/.061)**2))*3.9
            width=(base[1]-top[1])*.5
            z=(width*.26+vein)*sin(v)*w + width*.28*(1-k*k)
            dy=delta*cos(fold)-z*sin(fold)
            dz=delta*sin(fold)+z*cos(fold)
            X=mid[0]+(q[0]-mid[0])*w-259
            Y=mid[1]+dy-282
            angle=sign*(1-unfurl)*(-.47 if i else -1.21)
            size=.002+.998*growth
            neck=7.6*ease(growth/.13)*exp(-((u/.14)**2))
            return (jx+neck*k*(1 if i else -.85)+size*(X*cos(angle)-Y*sin(angle)),
                    jy+neck*k*.32 + neck*.68+size*(Y*cos(angle)+X*sin(angle)),
                    neck*sin(v)-neck*.55+size*(dz+sin(u*pi)*35*(1-unfurl)+sign*5*u))
        return blade
    return stem,leaf(0),leaf(1)

def coords(fn,n,m):
    points=np.array([fn(i/n,j*2*pi/m) for i in range(n+1) for j in range(m)])
    return ((points-[250,250,0])*[.01,-.01,.01]).astype('f')
for idx,(name,n,m) in enumerate([('Seed and shoot',100,56),('West blade',64,60),('East blade',72,60)]):
    mesh=bpy.data.meshes.new(name)
    faces=[]
    for i in range(n):
        for j in range(m):
            a=i*m+j
            b=i*m+(j+1)%m
            face=(a,b,b+m,a+m)
            faces.append(face if idx!=1 else face[::-1])
    mesh.from_pydata(coords(pose(0)[idx],n,m).tolist(),[],faces)
    mesh.update()
    for poly in mesh.polygons:poly.use_smooth=True
    obj=bpy.data.objects.new(name,mesh)
    sc.collection.objects.link(obj)
    mesh.materials.append(silver)
    if idx == 0:
        mesh.materials.append(seed)
        for poly in mesh.polygons:
            if poly.index < 56*m:
                poly.material_index = 1
    obj.shape_key_add(name="Seed")
    for frame in range(2,85):
        key=obj.shape_key_add(name="Growth %02d"%frame,from_mix=False)
        key.data.foreach_set("co",coords(pose((frame-1)/83)[idx],n,m).ravel())
        for f,v in [(frame-1,0),(frame,1),(frame+1,0)]:
            key.value=v
            key.keyframe_insert("value",frame=f)
sc.frame_set(84)
sc.render.filepath="//frames/"
bpy.ops.wm.save_as_mainfile(filepath=str(out/"Organic.blend"),compress=True)
for f in ([1,26,44,64,84] if '--proof' in sys.argv else range(1,85)):
    sc.frame_set(f)
    sc.render.filepath=str(out/("frame%02d.png"%f))
    bpy.ops.render.render(write_still=True)

