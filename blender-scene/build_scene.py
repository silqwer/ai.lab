"""캐릭터 시트 → Blender 씬 한 번에 만들기.

실행:
  Blender --background --python build_scene.py -- <grey|look> <출력폴더> <video|stills|none>

grey : 텍스처 없는 회색 맵 (Workbench) — 동선 확인용
look : 초록 이끼 · 따뜻한 햇살 · 오래된 돌길 룩 (EEVEE)
두 모드는 같은 씬·같은 카메라·같은 달리기 키프레임을 쓴다. 그래서 회색 미리보기 동선이 최종까지 그대로 이어진다.
"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
MODE = argv[0] if len(argv) > 0 else 'look'
OUT = os.path.abspath(argv[1] if len(argv) > 1 else 'renders')
JOB = argv[2] if len(argv) > 2 else 'stills'
os.makedirs(OUT, exist_ok=True)

FPS = 24
FRAMES = 192          # 8초
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = FPS
scene.frame_start, scene.frame_end = 1, FRAMES


# ───────────────────────── 공통 도우미 ─────────────────────────
def active():
    return bpy.context.active_object


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True


def setmat(o, *mats):
    for m in mats:
        if m:
            o.data.materials.append(m)


def parent(o, p):
    bpy.context.view_layer.update()
    o.parent = p
    o.matrix_parent_inverse = p.matrix_world.inverted()


def align_z(o, d):
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector(d).normalized())


def empty(name, loc=(0, 0, 0), par=None):
    o = bpy.data.objects.new(name, None)
    scene.collection.objects.link(o)
    o.location = loc
    if par:
        parent(o, par)
    return o


def sphere(name, r, loc, scale=(1, 1, 1), mat=None, seg=32, par=None, flat=False):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    o = active(); o.name = name; o.scale = scale
    if not flat:
        smooth(o)
    setmat(o, mat)
    if par:
        parent(o, par)
    return o


def cylinder(name, r, depth, loc, mat=None, par=None, d=None, scale=(1, 1, 1), verts=32):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, vertices=verts)
    o = active(); o.name = name; o.scale = scale
    smooth(o)
    if d is not None:
        align_z(o, d)
    setmat(o, mat)
    if par:
        parent(o, par)
    return o


def cone(name, r, depth, loc, d, mat=None, par=None, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=0, depth=depth, location=loc, vertices=24)
    o = active(); o.name = name; o.scale = scale
    smooth(o)
    align_z(o, d)
    setmat(o, mat)
    if par:
        parent(o, par)
    return o


def box(name, size, loc, mat=None, rotz=0.0, bevel=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = active(); o.name = name; o.scale = size; o.rotation_euler.z = rotz
    if bevel:
        m = o.modifiers.new('bevel', 'BEVEL'); m.width = bevel; m.segments = 2
    setmat(o, mat)
    return o


def ico(name, r, loc, mat=None, jitter=0.0, scale=(1, 1, 1), subdiv=2):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=loc, subdivisions=subdiv)
    o = active(); o.name = name; o.scale = scale
    if jitter:
        bm = bmesh.new(); bm.from_mesh(o.data)
        for v in bm.verts:
            v.co *= 1 + random.uniform(-jitter, jitter)
        bm.to_mesh(o.data); bm.free()
    setmat(o, mat)
    return o


def delete_verts(o, cond):
    bm = bmesh.new(); bm.from_mesh(o.data)
    L = o.location
    dead = [v for v in bm.verts if cond(v.co.x + L.x, v.co.y + L.y, v.co.z + L.z)]
    bmesh.ops.delete(bm, geom=dead, context='VERTS')
    bm.to_mesh(o.data); bm.free()


# ───────────────────────── 재질 ─────────────────────────
def mat_basic(name, color, rough=0.6, spec=0.25):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular'].default_value = spec
    m.diffuse_color = (*color, 1)
    return m


def mat_mossy(name, stone, moss, moss_amt):
    """윗면과 노이즈를 따라 이끼가 낀 돌. moss_amt 0~1."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; b.inputs['Roughness'].default_value = 0.9; b.inputs['Specular'].default_value = 0.15
    geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ')
    L.new(geo.outputs['Normal'], sep.inputs[0])
    tc = N.new('ShaderNodeTexCoord'); noise = N.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 3.0; noise.inputs['Detail'].default_value = 8
    L.new(tc.outputs['Object'], noise.inputs['Vector'])
    mad = N.new('ShaderNodeMath'); mad.operation = 'MULTIPLY_ADD'
    L.new(sep.outputs['Z'], mad.inputs[0]); mad.inputs[1].default_value = 0.55
    L.new(noise.outputs['Fac'], mad.inputs[2])
    ramp = N.new('ShaderNodeValToRGB'); L.new(mad.outputs[0], ramp.inputs[0])
    thr = 1.3 - moss_amt
    e0, e1 = ramp.color_ramp.elements
    e0.position, e0.color = max(thr, 0.0), (0, 0, 0, 1)
    e1.position, e1.color = min(thr + 0.12, 1.0), (1, 1, 1, 1)
    info = N.new('ShaderNodeObjectInfo')
    var = N.new('ShaderNodeMixRGB'); L.new(info.outputs['Random'], var.inputs['Fac'])
    var.inputs['Color1'].default_value = (*[c * 0.72 for c in stone], 1)
    var.inputs['Color2'].default_value = (*[c * 1.12 for c in stone], 1)
    mix = N.new('ShaderNodeMixRGB'); L.new(ramp.outputs['Color'], mix.inputs['Fac'])
    L.new(var.outputs['Color'], mix.inputs['Color1'])
    mix.inputs['Color2'].default_value = (*moss, 1)
    L.new(mix.outputs['Color'], b.inputs['Base Color'])
    m.diffuse_color = (*stone, 1)
    return m


def mat_noise2(name, c1, c2, scale=4.0, rough=0.85):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Specular'].default_value = 0.2
    tc = N.new('ShaderNodeTexCoord'); noise = N.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = scale; noise.inputs['Detail'].default_value = 5
    L.new(tc.outputs['Object'], noise.inputs['Vector'])
    mix = N.new('ShaderNodeMixRGB'); L.new(noise.outputs['Fac'], mix.inputs['Fac'])
    mix.inputs['Color1'].default_value = (*c1, 1); mix.inputs['Color2'].default_value = (*c2, 1)
    L.new(mix.outputs['Color'], b.inputs['Base Color'])
    m.diffuse_color = (*c1, 1)
    return m


def mat_outline():
    m = bpy.data.materials.new('Outline'); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes
    N.remove(N['Principled BSDF'])
    em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (0.01, 0.01, 0.012, 1)
    nt.links.new(em.outputs[0], N['Material Output'].inputs['Surface'])
    m.use_backface_culling = True
    return m


SKIN = mat_basic('Skin', (0.96, 0.74, 0.62), 0.55)
SKIN_D = mat_basic('SkinShade', (0.82, 0.52, 0.45), 0.6)
HAIR = mat_basic('Hair', (0.035, 0.032, 0.04), 0.72, 0.2)
TEE = mat_basic('Tee', (0.035, 0.035, 0.04), 0.8)
PANTS = mat_basic('Pants', (0.28, 0.31, 0.36), 0.85)
SHOE = mat_basic('Shoe', (0.92, 0.92, 0.9), 0.5)
DARK = mat_basic('EyeDark', (0.01, 0.01, 0.012), 0.2, 0.6)
MOUTH = mat_basic('Mouth', (0.35, 0.06, 0.07), 0.5)
TEETH = mat_basic('Teeth', (0.97, 0.97, 0.95), 0.35)
OUTLINE = mat_outline()

STONE_PATH = mat_mossy('PathStone', (0.34, 0.3, 0.24), (0.2, 0.34, 0.07), 0.28)
STONE_WALL = mat_mossy('WallStone', (0.31, 0.29, 0.25), (0.18, 0.36, 0.06), 0.78)
GRASS = mat_noise2('Grass', (0.11, 0.26, 0.04), (0.24, 0.38, 0.07), 0.8)
LEAF = mat_noise2('Leaf', (0.08, 0.24, 0.05), (0.22, 0.38, 0.08), 2.0, 0.7)
LEAF2 = mat_noise2('LeafWarm', (0.22, 0.36, 0.06), (0.4, 0.46, 0.1), 2.0, 0.7)
BARK = mat_noise2('Bark', (0.22, 0.14, 0.08), (0.34, 0.24, 0.14), 6.0)
HILL = mat_noise2('Hill', (0.2, 0.36, 0.12), (0.3, 0.44, 0.16), 0.3)


# ───────────────────────── 캐릭터 (정면 = -Y) ─────────────────────────
HERO = argv[3] if len(argv) > 3 else 'mesh'      # mesh: Hunyuan3D 모델 + 뼈대 / toy: 도형 조합
if HERO == 'toy':
    OUTLINED = []

    hero = empty('Hero')
    bob = empty('HeroBob', (0, 0, 0), hero)

    HC = Vector((0, 0, 0.98)); HR = 0.24        # 머리 중심, 반지름


    def face_y(x, z, lift=0.004):
        return -math.sqrt(max(HR * HR - x * x - (z - HC.z) ** 2, 0)) - lift


    head = empty('HeadPivot', (0, 0, 0.82), bob)
    OUTLINED.append(sphere('Head', HR, HC, mat=SKIN, par=head))
    for sx in (-1, 1):
        OUTLINED.append(sphere(f'Ear{sx}', 0.06, (sx * 0.232, 0.02, 0.955), (0.5, 0.9, 1.0), SKIN, par=head))
        sphere(f'Eye{sx}', 0.034, (sx * 0.088, face_y(sx * 0.088, 1.0, 0.0), 1.0), (0.78, 0.35, 1.15), DARK, par=head)
        # 눈썹: 짧은 호
        cu = bpy.data.curves.new(f'Brow{sx}', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.008
        sp = cu.splines.new('POLY'); sp.points.add(4)
        for i in range(5):
            t = i / 4; x = sx * (0.045 + 0.09 * t); z = 1.07 + 0.018 * math.sin(math.pi * t)
            sp.points[i].co = (x, face_y(x, z, 0.002), z, 1)
        bo = bpy.data.objects.new(f'Brow{sx}', cu); scene.collection.objects.link(bo); cu.materials.append(DARK)
        parent(bo, head)
    sphere('Nose', 0.022, (0, face_y(0, 0.94, -0.006), 0.94), (1, 0.8, 0.9), SKIN_D, par=head)
    mouth = sphere('Mouth', 0.075, (0, face_y(0, 0.9, -0.012), 0.902), (1, 0.32, 0.62), MOUTH)
    delete_verts(mouth, lambda x, y, z: z > 0.903)
    parent(mouth, head)
    teeth = sphere('Teeth', 0.06, (0, face_y(0, 0.895, -0.006), 0.897), (1, 0.3, 0.2), TEETH, par=head)

    # 머리카락: 구 껍데기에서 얼굴·귀 쪽을 파내고, 앞머리·삐침 머리를 원뿔로 얹는다
    hc = Vector((0, 0.018, 1.0)); hr = 0.264
    cap = sphere('HairCap', hr, hc, mat=HAIR, seg=48)
    delete_verts(cap, lambda x, y, z: z < 0.80 or (y < -0.05 and z < 1.075) or (y < 0.07 and z < 0.975))
    parent(cap, head); OUTLINED.append(cap)


    def hair_spike(name, x, z, d, r=0.065, length=0.17, front=True, flat=0.45):
        yb = (-1 if front else 1) * math.sqrt(max(hr * hr - x * x - (z - hc.z) ** 2, 0)) + hc.y
        base = Vector((x, yb, z)); dv = Vector(d).normalized()
        o = cone(name, r, length, base + dv * length * 0.42, dv, HAIR, head, (1, flat, 1))
        OUTLINED.append(o)


    for i, x in enumerate((-0.19, -0.11, -0.03, 0.05, 0.13, 0.2)):      # 한쪽으로 넘긴 앞머리 (눈썹 위에서 끝)
        hair_spike(f'Fringe{i}', x, 1.18 - abs(x) * 0.35, (0.55, -0.4, -1), 0.075 + 0.012 * (i % 2), 0.13 + 0.02 * (i % 2))
    for i in range(9):                                                   # 뒤·옆으로 뻗친 머리 (실루엣)
        a = math.radians(205 + i * 16)
        x = hr * 0.93 * math.cos(a); yy = -hr * 0.93 * math.sin(a)
        hair_spike(f'Back{i}', x, 1.0, (x * 0.7, yy * 0.7, -1), 0.075, 0.16, front=yy < 0, flat=0.45)

    for sx in (-1, 1):                                                   # 귀 위 옆머리
        hair_spike(f'Side{sx}', sx * 0.22, 1.03, (sx * 0.25, -0.05, -1), 0.06, 0.15)
    for i, x in enumerate((-0.11, -0.035, 0.04, 0.115)):                 # 뒷목 삐침 (짧고 아래로)
        hair_spike(f'Nape{i}', x, 0.85, (x * 0.4, 0.1, -1), 0.05, 0.09, front=False, flat=0.4)
    hair_spike('Tuft0', 0.03, 1.235, (0.5, 0.6, 0.7), 0.045, 0.11, front=False, flat=0.55)   # 정수리 삐침

    # 몸통 · 목
    OUTLINED.append(cylinder('Neck', 0.055, 0.12, (0, 0, 0.79), SKIN, bob))
    OUTLINED.append(cylinder('Torso', 0.16, 0.32, (0, 0, 0.6), TEE, bob, scale=(1.05, 0.72, 1)))
    OUTLINED.append(sphere('Shoulders', 0.16, (0, 0, 0.74), (1.1, 0.74, 0.42), TEE, par=bob))

    # 팔 (어깨 피벗 → 소매 · 팔 · 손)
    arm_piv = {}
    for sx in (-1, 1):
        p = empty(f'ArmPivot{sx}', (sx * 0.19, 0, 0.72), bob); arm_piv[sx] = p
        d = Vector((sx * math.sin(math.radians(16)), 0, -math.cos(math.radians(16))))
        sh = Vector(p.location)
        OUTLINED.append(cylinder(f'Sleeve{sx}', 0.066, 0.15, sh + d * 0.06, TEE, p, d))
        OUTLINED.append(cylinder(f'Arm{sx}', 0.042, 0.28, sh + d * 0.2, SKIN, p, d))
        OUTLINED.append(sphere(f'Hand{sx}', 0.052, sh + d * 0.35, (0.9, 0.8, 1.1), SKIN, par=p))

    # 다리 (엉덩이 피벗 → 바지 · 신발)
    leg_piv = {}
    OUTLINED.append(sphere('Hips', 0.15, (0, 0, 0.44), (1.08, 0.75, 0.5), PANTS, par=bob))
    for sx in (-1, 1):
        p = empty(f'LegPivot{sx}', (sx * 0.085, 0, 0.44), bob); leg_piv[sx] = p
        OUTLINED.append(cylinder(f'Leg{sx}', 0.07, 0.36, (sx * 0.085, 0, 0.26), PANTS, p))
        OUTLINED.append(sphere(f'Shoe{sx}', 0.1, (sx * 0.085, -0.035, 0.05), (0.72, 1.15, 0.52), SHOE, par=p))

    # 시트 그림처럼 굵은 외곽선 (뒤집은 껍데기)
    for o in OUTLINED:
        o.data.materials.append(OUTLINE)
        m = o.modifiers.new('outline', 'SOLIDIFY')
        m.thickness = 0.011; m.offset = 1.0; m.use_flip_normals = True; m.material_offset = 1
else:
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hero'))
    import hero_rig
    hero = empty('Hero')
    bob = empty('HeroBob', (0, 0, 0), hero)
    rig, hero_mesh = hero_rig.build(scene, OUTLINE)
    parent(rig, bob)


# ───────────────────────── 동선 (Catmull-Rom 경로) ─────────────────────────
class Path:
    def __init__(self, pts, per=120):
        P = [Vector((x, y, 0)) for x, y in pts]
        n = len(P); dense = []
        for i in range(n - 1):
            p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n - 1)]
            for k in range(per):
                t = k / per; t2, t3 = t * t, t * t * t
                dense.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
        dense.append(P[-1])
        self.pts = dense; self.cum = [0.0]
        for a, b in zip(dense, dense[1:]):
            self.cum.append(self.cum[-1] + (b - a).length)
        self.length = self.cum[-1]

    def at(self, s):
        s = min(max(s, 0.0), self.length)
        lo, hi = 0, len(self.cum) - 1
        while hi - lo > 1:
            mid = (lo + hi) // 2
            if self.cum[mid] <= s: lo = mid
            else: hi = mid
        seg = self.cum[hi] - self.cum[lo] or 1e-6
        return self.pts[lo].lerp(self.pts[hi], (s - self.cum[lo]) / seg)

    def tangent(self, s):
        return (self.at(s + 0.35) - self.at(s - 0.35)).normalized()

    def dist(self, p):
        return min((Vector((p.x, p.y, 0)) - q).length for q in self.pts[::20])


path = Path([(-5, -4), (0, 0), (4, 2.4), (8, 2.0), (11.5, 4.8), (13.5, 8.8), (12.8, 12.8),
             (14.6, 16.8), (18.4, 19.0), (22.5, 19.6), (27, 21)])
S0, RUN = 5.0, 23.0                       # 출발 지점, 달리는 거리(m)
S_ARCH = S0 + RUN + 2.2
GROUND_Z = 0.05


def side_of(t):
    return Vector((t.y, -t.x, 0))         # 진행 방향 기준 오른쪽


# ───────────────────────── 회색 맵 (블록아웃) ─────────────────────────
bpy.ops.mesh.primitive_plane_add(size=160, location=(10, 10, 0))
ground = active(); ground.name = 'Ground'; setmat(ground, GRASS)

# 돌길: 진행 방향을 따라 판돌을 깐다 (군데군데 빠진 오래된 길)
s = 0.0; i = 0
while s < path.length:
    c = path.at(s); t = path.tangent(s); sd = side_of(t)
    for lat in (-0.62, -0.21, 0.21, 0.62):
        if random.random() < 0.1:
            continue
        w = random.uniform(0.3, 0.4); l = random.uniform(0.28, 0.36)
        p = c + sd * (lat + random.uniform(-0.05, 0.05)) + t * random.uniform(-0.04, 0.04)
        p.z = 0.025
        box(f'Pave{i}', (w, l, 0.06 + random.uniform(0, 0.02)), p, STONE_PATH,
            math.atan2(t.y, t.x) + random.uniform(-0.18, 0.18), 0.03)
        i += 1
    s += 0.36

# 길 양옆 무너진 돌담
s = 1.5; k = 0
while s < path.length - 2:
    if random.random() < 0.6:
        side = random.choice((-1, 1))
        t = path.tangent(s); sd = side_of(t)
        rows = random.randint(1, 3)
        for r in range(rows):
            n_blk = random.randint(2, 4) - (1 if r == rows - 1 else 0)
            for b in range(max(n_blk, 1)):
                ss = s + b * 0.52 + r * 0.2
                c = path.at(ss) + side_of(path.tangent(ss)) * side * (1.35 + random.uniform(0, 0.15))
                c.z = 0.16 + r * 0.3
                if path.dist(c) < 1.15 or abs(ss - S_ARCH) < 3.0:
                    continue
                box(f'Wall{k}', (0.5, 0.36, 0.3), c, STONE_WALL,
                    math.atan2(t.y, t.x) + random.uniform(-0.12, 0.12), 0.035)
                k += 1
    s += random.uniform(2.0, 3.0)

# 도착 지점 아치
t = path.tangent(S_ARCH); sd = side_of(t); base = path.at(S_ARCH); yaw = math.atan2(t.y, t.x)
for side in (-1, 1):
    for r in range(5):
        c = base + sd * side * 1.15; c.z = 0.2 + r * 0.4
        box(f'Pillar{side}_{r}', (0.5, 0.5, 0.4), c, STONE_WALL, yaw + random.uniform(-0.06, 0.06), 0.04)
lint = base.copy(); lint.z = 2.2
box('Lintel', (0.6, 2.9, 0.4), lint, STONE_WALL, yaw, 0.04)

# 바위
for j in range(34):
    for _ in range(40):
        p = Vector((random.uniform(-10, 32), random.uniform(-10, 30), 0))
        if 1.9 < path.dist(p) < 9:
            break
    r = random.uniform(0.25, 0.7); p.z = r * 0.3
    o = ico(f'Rock{j}', r, p, STONE_WALL, 0.18, (1, random.uniform(0.7, 1.2), random.uniform(0.55, 0.8)))
    o.rotation_euler.z = random.uniform(0, 6.28)

# 나무 · 덤불
for j in range(46):
    for _ in range(60):
        p = Vector((random.uniform(-14, 36), random.uniform(-14, 34), 0))
        if path.dist(p) > 3.4:
            break
    h = random.uniform(2.0, 3.2)
    cylinder(f'Trunk{j}', 0.14, h, (p.x, p.y, h / 2), BARK, verts=10)
    leaf = LEAF if random.random() < 0.6 else LEAF2
    for q in range(3):
        rr = random.uniform(0.8, 1.25)
        ico(f'Crown{j}_{q}', rr, (p.x + random.uniform(-0.5, 0.5), p.y + random.uniform(-0.5, 0.5), h + random.uniform(-0.1, 0.8)),
            leaf, 0.12, (1, 1, 0.85), 1)
for j in range(70):
    for _ in range(40):
        p = Vector((random.uniform(-10, 32), random.uniform(-10, 30), 0))
        if 1.85 < path.dist(p) < 7:
            break
    rr = random.uniform(0.3, 0.55)
    ico(f'Bush{j}', rr, (p.x, p.y, rr * 0.5), LEAF if j % 3 else LEAF2, 0.15, (1.2, 1, 0.8), 1)

# 먼 언덕
for j, (x, y, r) in enumerate(((40, 40, 18), (-20, 45, 22), (55, 5, 20), (10, 60, 25), (-30, 10, 16))):
    sphere(f'Hill{j}', r, (x, y, -r * 0.62), (1, 1, 0.6), HILL, seg=24)


# ───────────────────────── 달리기 · 카메라 키프레임 ─────────────────────────
cam_data = bpy.data.cameras.new('Cam'); cam_data.lens = 30; cam_data.clip_end = 300
cam = bpy.data.objects.new('Cam', cam_data); scene.collection.objects.link(cam); scene.camera = cam
cam.rotation_mode = 'QUATERNION'

RAMP = 16
v = RUN / (FRAMES - RAMP / 2)
STRIDE = 1.25                                # 한 사이클(두 걸음)에 가는 거리


def run_dist(f):
    f = f - 1
    return v * f * f / (2 * RAMP) if f < RAMP else v * (f - RAMP / 2)


cam_prev = None
for f in range(1, FRAMES + 1):
    d = run_dist(f); s = S0 + d
    p = path.at(s); t = path.tangent(s)
    hero.location = (p.x, p.y, GROUND_Z)
    hero.rotation_euler = (0, 0, math.atan2(t.x, -t.y))
    ph = 2 * math.pi * d / STRIDE
    speed = min(1.0, (f - 1) / RAMP + 0.15)
    if HERO == 'toy':
        sw = math.sin(ph) * speed
        leg_piv[-1].rotation_euler.x = 0.62 * sw
        leg_piv[1].rotation_euler.x = -0.62 * sw
        arm_piv[1].rotation_euler.x = 0.7 * sw
        arm_piv[-1].rotation_euler.x = -0.7 * sw
        bob.location.z = 0.045 * abs(math.cos(ph)) * speed
        bob.rotation_euler.x = 0.12 * speed
        head.rotation_euler.x = -0.06 * speed
        animated = (hero, bob, head, *leg_piv.values(), *arm_piv.values())
    else:
        bob.location.z = 0.04 * abs(math.cos(ph)) * speed
        hero_rig.run_pose(rig, ph, speed)
        hero_rig.keyframe(rig, f)
        animated = (hero, bob)
    for o in animated:
        o.keyframe_insert('location', frame=f)
        o.keyframe_insert('rotation_euler', frame=f)

    # 3인칭 추적 카메라: 뒤쪽 위에서 따라가며 살짝 앞을 본다
    sc = s - 3.3
    pc = path.at(sc); tc = path.tangent(sc)
    camp = pc + side_of(tc) * 0.85 + Vector((0, 0, 1.7))
    if cam_prev is not None:
        camp = cam_prev.lerp(camp, 0.35)
    cam_prev = camp
    look = path.at(s + 1.6) + Vector((0, 0, 0.7))
    cam.location = camp
    cam.rotation_quaternion = (look - camp).to_track_quat('-Z', 'Y')
    cam.keyframe_insert('location', frame=f)
    cam.keyframe_insert('rotation_quaternion', frame=f)


# ───────────────────────── 조명 · 렌더 설정 ─────────────────────────
world = bpy.data.worlds.new('World'); scene.world = world
sun_d = bpy.data.lights.new('Sun', 'SUN')
sun = bpy.data.objects.new('Sun', sun_d); scene.collection.objects.link(sun)
sun.rotation_mode = 'QUATERNION'
sun.rotation_quaternion = Vector((0, 0, -1)).rotation_difference(Vector((-0.55, -0.75, -0.3)).normalized())

r = scene.render
r.resolution_x, r.resolution_y = (1280, 720)
r.resolution_percentage = 100

if MODE == 'grey':
    r.engine = 'BLENDER_WORKBENCH'
    sh = scene.display.shading
    sh.light = 'STUDIO'; sh.color_type = 'SINGLE'; sh.single_color = (0.62, 0.62, 0.62)
    sh.show_shadows = True; sh.show_cavity = True; sh.show_backface_culling = True
    scene.display.shadow_focus = 0.6
    scene.display.light_direction = (-0.55, -0.75, 0.42)
    world.color = (0.78, 0.78, 0.78)
    scene.display_settings.display_device = 'sRGB'
    scene.view_settings.view_transform = 'Standard'
else:
    r.engine = 'BLENDER_EEVEE'
    ee = scene.eevee
    ee.taa_render_samples = 48
    ee.use_gtao = True; ee.gtao_distance = 0.6
    ee.use_soft_shadows = True; ee.shadow_cascade_size = '4096'
    ee.use_bloom = True; ee.bloom_intensity = 0.03; ee.bloom_threshold = 1.2
    ee.use_volumetric_lights = True
    sun_d.energy = 4.0; sun_d.color = (1.0, 0.7, 0.42); sun_d.angle = math.radians(3)
    sun_d.shadow_cascade_max_distance = 45; sun_d.shadow_cascade_count = 4
    world.use_nodes = True
    nt = world.node_tree; N = nt.nodes; L = nt.links
    tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Generated'], sep.inputs[0])
    ramp = N.new('ShaderNodeValToRGB'); L.new(sep.outputs['Z'], ramp.inputs[0])
    e0, e1 = ramp.color_ramp.elements
    e0.position, e0.color = 0.0, (1.0, 0.72, 0.45, 1)
    e1.position, e1.color = 0.32, (0.25, 0.48, 0.85, 1)
    bg = N['Background']; bg.inputs['Strength'].default_value = 0.75
    L.new(ramp.outputs['Color'], bg.inputs['Color'])
    # 은은한 공기층 (멀어질수록 따뜻하게 흐려짐)
    vol = N.new('ShaderNodeVolumePrincipled')
    vol.inputs['Density'].default_value = 0.012
    vol.inputs['Color'].default_value = (1.0, 0.82, 0.6, 1)
    L.new(vol.outputs[0], N['World Output'].inputs['Volume'])
    ee.volumetric_end = 80; ee.volumetric_tile_size = '8'
    scene.view_settings.view_transform = 'Filmic'
    scene.view_settings.look = 'Medium High Contrast'

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f'scene_{MODE}.blend'), compress=True)
for bak in (os.path.join(OUT, f'scene_{MODE}.blend1'),):
    if os.path.exists(bak):
        os.remove(bak)

if JOB == 'stills':
    r.image_settings.file_format = 'PNG'
    for f in (1, FRAMES // 2, FRAMES):
        scene.frame_set(f)
        r.filepath = os.path.join(OUT, f'{MODE}_f{f:03d}.png')
        bpy.ops.render.render(write_still=True)
elif JOB == 'hero':
    # 캐릭터 확인용 정면·측면·후면 (시트와 비교)
    scene.frame_set(1)
    if HERO == 'toy':
        for o in (hero, bob, head, *leg_piv.values(), *arm_piv.values()):
            o.animation_data_clear()
        for o in (bob, head, *leg_piv.values(), *arm_piv.values()):
            o.location = o.location if o is not bob else (0, 0, 0)
            o.rotation_euler = (0, 0, 0)
    else:
        for o in (hero, bob, rig):
            o.animation_data_clear()
        bob.location = (0, 0, 0)
        for pb in rig.pose.bones:
            pb.rotation_quaternion = (1, 0, 0, 0)
    hero.location = (-40, -40, 0); hero.rotation_euler = (0, 0, 0)
    cam.animation_data_clear(); cam_data.lens = 60
    r.image_settings.file_format = 'PNG'; r.resolution_x, r.resolution_y = 1600, 900
    target = Vector((-40, -40, 0.62))
    for name, d in (('front', (0, -1, 0)), ('side', (-1, 0, 0)), ('back', (0, 1, 0))):
        cam.location = target + Vector(d) * 4.2 + Vector((0, 0, 0.25))
        cam.rotation_quaternion = (target - cam.location).to_track_quat('-Z', 'Y')
        r.filepath = os.path.join(OUT, f'{MODE}_hero_{name}.png')
        bpy.ops.render.render(write_still=True)
elif JOB == 'video':
    r.image_settings.file_format = 'FFMPEG'
    r.ffmpeg.format = 'MPEG4'; r.ffmpeg.codec = 'H264'
    r.ffmpeg.constant_rate_factor = 'HIGH'; r.ffmpeg.ffmpeg_preset = 'GOOD'
    r.filepath = os.path.join(OUT, f'{MODE}_')
    bpy.ops.render.render(animation=True)
    os.replace(os.path.join(OUT, f'{MODE}_{1:04d}-{FRAMES:04d}.mp4'), os.path.join(OUT, f'{MODE}.mp4'))
