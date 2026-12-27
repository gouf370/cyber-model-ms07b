"""Import the GLB into a clean, self-contained Blender studio.

blender -b --factory-startup --python-exit-code 2 -P studio.py -- artifacts/MS-07B.glb
Add --render after the GLB path to render a still. Tested with Blender 4.3.2.
"""
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector


def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat("-Z", "Y").to_euler()


def studio(glb):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb))
    scene = bpy.context.scene
    scene.name = glb.stem + " · KIT LAB"
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.length_unit = "MILLIMETERS"
    scene.render.engine = "CYCLES"
    scene.cycles.max_bounces = 5
    scene.cycles.transparent_max_bounces = 12
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = .016
    scene.cycles.filter_width = 1.24
    # Distribution builds of Blender may lack OIDN. No external dependencies in the .blend.
    scene.cycles.use_denoising = bool(getattr(bpy.app.build_options, "openimagedenoise", False))
    scene.cycles.samples = 80 if scene.cycles.use_denoising else 256
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = 2100
    scene.render.resolution_y = 2400
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.world = bpy.data.worlds.new("Cool studio")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (.35, .416, .527, 1)
    bg.inputs[1].default_value = .355

    def collect(name, parent=None):
        c = bpy.data.collections.new(name)
        (parent or scene.collection).children.link(c)
        return c

    def move(obj, dest):
        for src in list(obj.users_collection):
            src.objects.unlink(obj)
        dest.objects.link(obj)

    roots = [o for o in scene.objects if o.type == "EMPTY" and not o.parent]
    pieces = [o for o in scene.objects if o.type == "MESH"]
    assert roots and pieces and all(p.get("key") for p in pieces)
    kit = collect(f"{glb.stem}   |   {len(pieces)} pcs")
    for i, root in enumerate(roots, 1):
        root.empty_display_size = .006
        group = collect(f"{i:02}   {root.name}", kit)
        for obj in [root] + list(root.children_recursive):
            move(obj, group)
    for c in list(bpy.data.collections):
        if not c.objects and not c.children:
            bpy.data.collections.remove(c)
    photos = collect("STUDIO   |   摄影棚")
    low = min((o.matrix_world @ v.co).z for o in pieces for v in o.data.vertices)
    bpy.ops.mesh.primitive_plane_add(size=3, location=(0, 0, low - .0001))
    plane = bpy.context.object
    plane.name = "Slate · 地台"
    move(plane, photos)
    plane.hide_select = True
    floor = bpy.data.materials.new("Slate")
    floor.use_nodes = True
    bsdf = floor.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (.035, .052, .079, 1)
    bsdf.inputs["Roughness"].default_value = .36
    floor.diffuse_color = (.035, .052, .079, 1)
    plane.data.materials.append(floor)
    target = Vector((-.0158, .002, .0962))
    bpy.ops.object.camera_add(location=(.239, -.557, .198))
    cam = bpy.context.object
    cam.name = "01   |   三分之四视角"
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = .23
    cam.data.clip_start = .0005
    cam.data.clip_end = 2.5
    cam.data.display_size = .04
    move(cam, photos)
    scene.camera = cam
    aim(cam, target)

    def extra_camera(label, matrix, scale):
        detail = cam.copy()
        detail.data = cam.data.copy()
        detail.data.name = detail.name = label
        photos.objects.link(detail)
        detail.matrix_world = matrix
        detail.data.ortho_scale = scale
        detail.data.display_size = .012
        return detail

    # Use the B5 plate as the coordinate frame. The shield's wrist angle
    # must not italicise the lettering in the orthographic study.
    plate = next((piece for piece in pieces if piece.get("key") == "shield-b5"), None)
    if plate:
        group = plate.parent
        orient = group.matrix_world.to_quaternion()
        basis = Matrix([orient @ Vector(axis) for axis in
                        ((1, 0, 0), (0, 0, 1), (0, -1, 0))]).transposed().to_4x4()
        basis.translation = group.matrix_world @ Vector((0, -.225, -.01246))
        extra_camera("02   |   B5  盾面转印贴 A", basis, .0288)
    if any(piece.get("key") == "head-c7" for piece in pieces):
        lens = extra_camera("03   |   C7  头盔与动力管", cam.matrix_world.copy(), .053)
        lens.location = (-.111, -.215, .232)
        aim(lens, (0, -.004, .1697))
    scene.camera = cam

    def area(label, pos, watts, width, color, ratio):
        bpy.ops.object.light_add(type="AREA", location=pos)
        light = bpy.context.object
        light.name = label
        light.data.shape = "RECTANGLE"
        light.data.size = width
        light.data.size_y = width * ratio
        light.data.energy = watts
        light.data.color = color
        move(light, photos)
        aim(light, (0, 0, .093))

    area("Key · 主灯", (-.28, -.246, .35), 1.83, .212, (1, .912, .846), 1.76)
    area("Fill · 补光", (.24, -.244, .168), .97, .098, (.687, .833, 1), 2.84)
    area("Rim · 轮廓", (.065, .19, .345), 2.43, .243, (.677, .862, 1), .44)
    area("Edge · 侧光", (-.152, .096, .167), .52, .069, (.376, .616, 1), 2.951)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = None
    bpy.context.view_layer.update()
    for area in bpy.context.screen.areas:
        if area.type != "VIEW_3D":
            continue
        space = area.spaces.active
        space.clip_start = .0001
        space.clip_end = 3
        space.region_3d.view_location = target
        space.region_3d.view_distance = .265
        space.region_3d.view_rotation = cam.rotation_euler.to_quaternion()
        space.region_3d.view_perspective = "CAMERA"
        space.region_3d.view_camera_zoom = 5
        space.overlay.show_overlays = False
        space.shading.type = "SOLID"
        space.shading.color_type = "MATERIAL"
        space.shading.show_cavity = True
        space.shading.cavity_type = "WORLD"
    scene["reference"] = "https://manual.bandai-hobby.net/menus/detail/840"
    scene["parts"] = len(pieces)
    scene["note"] = "展示用近似模型。选中零件后可在物体的自定义属性中查看板号、页码和步骤。"
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = "//" + glb.stem + "-studio.png"
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(glb.with_suffix(".blend")), compress=True)
    print("STUDIO_READY", len(pieces), len(roots))
    return scene


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:]
    scene = studio(Path(args[0]).resolve())
    if "--render" in args[1:]:
        bpy.ops.render.render(write_still=True)
