"""Rebuild the Secora pass using Blender 4.5 (bpy). Front is -Y, Z is up."""
import bpy, math, os
from pathlib import Path
out=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
def material(name,col,metal=0,rough=.38):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value=(*col,1)
    p['Metallic'].default_value=metal
    p['Roughness'].default_value=rough
    return m
pvc=material('Ivory',(0.96,.945,.892),0,.24)
metal=material('Steel',(.51,.59,.69),.81,.23)
inlay=material('Inset',(.073,.085,.12),.46,.34)
rail=material('Frost',(.50,.63,.85),.18,.22)
blue=material('Webbing',(.017,.042,.59),0,.5)
def finish(o,name,m):
    o.name=name
    o.data.materials.append(m)
    return o
def bevel(o,w):
    mod=o.modifiers.new('Chamfer','BEVEL')
    mod.width=w
    mod.segments=4
    mod.harden_normals=True
    o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
def plate(name,w,h,depth,r,y,z,m):
    ring=[]
    for i in range(4):
        cx=(w/2-r)*[1,-1,-1,1][i]
        cz=(h/2-r)*[1,1,-1,-1][i]
        for k in range(9):
            a=(i+k/8)*math.pi/2
            ring.append((cx+math.cos(a)*r,cz+math.sin(a)*r))
    n=len(ring)
    verts=[(x,yy,zz+z) for yy in (y-depth/2,y+depth/2) for x,zz in ring]
    faces=[tuple(range(n)),tuple(reversed(range(n,2*n)))]
    for i in range(n):
        j=(i+1)%n
        faces.append((i,i+n,j+n,j))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    o=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(o)
    finish(o,name,m)
    bevel(o,min(.012,depth*.32))
def box(name,loc,dims,m,w=.014):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=finish(bpy.context.object,name,m)
    o.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bevel(o,w)
plate('Protective edge',2.17,3.22,.088,.153,0,0,rail)
plate('Printed card',2.125,3.175,.106,.135,0,0,pvc)
for side in (-1,1):
    plate('Slot',.51,.064,.012,.031,side*.056,1.437,inlay)
    plate('Clip',.245,.352,.047,.026,side*.101,1.594,metal)
    box('Spring lip',(0,side*.118,1.471),(.249,.029,.042),metal,.008)
    for r,dep,mat in [(.053,.016,inlay),(.041,.023,metal)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=dep,location=(0,side*.13,1.615),rotation=(math.pi/2,0,0))
        bevel(finish(bpy.context.object,'Rivet',mat),.004)
box('Hinge',(0,0,1.73),(.264,.258,.079),metal,.025)
box('Webbing tab',(0,0,1.806),(.224,.062,.14),blue)
for x in (-.146,.146):
    box('Buckle',(x,0,1.87),(.046,.065,.23),metal)
box('Buckle top',(0,0,1.971),(.305,.06,.041),metal)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'secora.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out.parent/'assets/lab/secora.glb'),export_format='GLB',export_apply=True,export_yup=True)
os._exit(0)
