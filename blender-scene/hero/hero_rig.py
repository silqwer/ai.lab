"""Hunyuan3D 형태(hunyuan_shape.glb)를 게임 캐릭터로 만든다.

1. 높이 HEIGHT m, 발바닥 z=0, 정면 -Y 로 맞춘다.
2. 컬러 3면도(front/side/back_color.png)를 법선 방향에 따라 섞어 정점 색으로 투사한다.
3. 시트 비율로 잰 관절에 뼈대를 세우고, 뼈 굵기를 뺀 거리로 가중치를 직접 계산한다 (Mixamo 대신).
4. run_pose(phase, speed) 로 달리기 자세를 준다.
"""
import bpy, os, math
import numpy as np
from mathutils import Vector, Quaternion, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
HEIGHT = 1.25

# 원본 메시 좌표(높이 약 2)에서 잰 관절. (머리, 꼬리, 부모, 뼈 굵기)
BONES = {
    'hips':  ((0, 0, -0.56), (0, 0, -0.30), None, 0.25),
    'spine': ((0, 0, -0.30), (0, 0, 0.0), 'hips', 0.30),
    'chest': ((0, 0, 0.0), (0, 0, 0.13), 'spine', 0.30),
    'neck':  ((0, 0, 0.13), (0, 0, 0.2), 'chest', 0.10),
    'head':  ((0, 0, 0.2), (0, 0, 0.95), 'neck', 0.40),
}
for s, n in ((1, 'L'), (-1, 'R')):
    BONES.update({
        f'upperarm.{n}': ((s * 0.24, 0, 0.03), (s * 0.37, 0, -0.22), 'chest', 0.075),
        f'forearm.{n}':  ((s * 0.37, 0, -0.22), (s * 0.45, 0, -0.40), f'upperarm.{n}', 0.065),
        f'hand.{n}':     ((s * 0.45, 0, -0.40), (s * 0.50, 0, -0.52), f'forearm.{n}', 0.07),
        f'thigh.{n}':    ((s * 0.12, 0, -0.52), (s * 0.12, 0, -0.76), 'hips', 0.11),
        f'shin.{n}':     ((s * 0.12, 0, -0.76), (s * 0.12, 0, -0.92), f'thigh.{n}', 0.095),
        f'foot.{n}':     ((s * 0.12, 0, -0.92), (s * 0.12, -0.17, -0.97), f'shin.{n}', 0.085),
    })


def _load_img(path):
    img = bpy.data.images.load(path)
    w, h = img.size
    a = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1, :, :3]
    mask = a.min(axis=2) < 0.985
    cols = np.nonzero(mask.sum(axis=0) >= 25)[0]      # 워터마크 같은 작은 점은 무시
    rows = np.nonzero(mask.sum(axis=1) >= 6)[0]
    return a, (cols.min(), rows.min(), cols.max(), rows.max())


def _sample(img, u, v):
    a, (x0, y0, x1, y1) = img
    px = np.clip((x0 + u * (x1 - x0)).round().astype(int), 0, a.shape[1] - 1)
    py = np.clip((y0 + v * (y1 - y0)).round().astype(int), 0, a.shape[0] - 1)
    return a[py, px]


def _visible(co, axis_depth, a1, a2, sign, res=160, tol=0.02):
    """직교 투영 깊이 버퍼. axis_depth 축을 따라 sign 쪽에서 볼 때 가장 바깥 정점만 True."""
    def cell(ax):
        v = co[:, ax]; return np.clip(((v - v.min()) / (v.max() - v.min()) * (res - 1)).astype(int), 0, res - 1)
    idx = cell(a1) * res + cell(a2)
    d = co[:, axis_depth] * sign
    buf = np.full(res * res, -1e9); np.maximum.at(buf, idx, d)
    return (d >= buf[idx] - tol).astype(np.float64)


def _project_colors(me, co, nrm):
    front = _load_img(os.path.join(HERE, 'front_color.png'))
    back = _load_img(os.path.join(HERE, 'back_color.png'))
    side = _load_img(os.path.join(HERE, 'side_color.png'))
    mn, mx = co.min(axis=0), co.max(axis=0)
    ux = (co[:, 0] - mn[0]) / (mx[0] - mn[0])
    uy = (co[:, 1] - mn[1]) / (mx[1] - mn[1])
    vz = (mx[2] - co[:, 2]) / (mx[2] - mn[2])
    cf = _sample(front, ux, vz)
    cb = _sample(back, 1 - ux, vz)          # 뒤에서 본 그림은 좌우가 뒤집힌다
    cs = _sample(side, uy, vz)              # 옆모습: 그림 왼쪽 = 얼굴(-Y)
    nx, ny, nz = nrm[:, 0], nrm[:, 1], nrm[:, 2]
    # 각 방향에서 실제로 보이는 정점만 그 그림을 받는다 (팔에 가린 옆구리 등)
    vis_f = _visible(co, 1, 0, 2, -1); vis_b = _visible(co, 1, 0, 2, 1)
    vis_px = _visible(co, 0, 1, 2, 1); vis_nx = _visible(co, 0, 1, 2, -1)
    top = np.clip(nz, 0, None) ** 4
    yc = (mn[1] + mx[1]) / 2
    wf = (np.clip(-ny, 0, None) ** 4 + top * (co[:, 1] < yc)) * vis_f + 1e-4
    wb = (np.clip(ny, 0, None) ** 4 + top * (co[:, 1] >= yc)) * vis_b
    ws = (np.clip(nx, 0, None) ** 4 * vis_px + np.clip(-nx, 0, None) ** 4 * vis_nx) * 0.35
    # 그림 배경(순백)이 찍힌 표본은 버린다
    wf *= cf.min(axis=1) < 0.998; wb *= cb.min(axis=1) < 0.998; ws *= cs.min(axis=1) < 0.998
    tot = wf + wb + ws
    col = (cf * wf[:, None] + cb * wb[:, None] + cs * ws[:, None]) / np.maximum(tot, 1e-9)[:, None]
    # 어느 그림에서도 안 보이는 정점(겨드랑이 안쪽 등)은 이웃 색으로 메운다
    ok = tot > 1e-3
    ev = np.zeros(len(me.edges) * 2, dtype=np.int64); me.edges.foreach_get('vertices', ev); ev = ev.reshape(-1, 2)
    for _ in range(200):
        bad = ~ok
        if not bad.any():
            break
        acc = np.zeros_like(col); cnt = np.zeros(len(col))
        for a, b in ((ev[:, 0], ev[:, 1]), (ev[:, 1], ev[:, 0])):
            m = ok[b]
            np.add.at(acc, a[m], col[b[m]]); np.add.at(cnt, a[m], 1)
        fill = bad & (cnt > 0)
        col[fill] = acc[fill] / cnt[fill][:, None]; ok = ok | fill
    # 얼굴 앞면은 정면 그림만 쓴다 (옆모습의 눈·입이 볼에 번지지 않게)
    fr = (ny < -0.45) & (vis_f > 0) & (cf.min(axis=1) < 0.998)
    col[fr] = cf[fr]
    return col, ev


# 원본 일러스트처럼 단색 면으로 칠한다 (sRGB)
PALETTE = {
    'skin': (0.98, 0.82, 0.71), 'mouth': (0.42, 0.1, 0.12), 'hair': (0.07, 0.065, 0.08), 'line': (0.05, 0.04, 0.05),
    'tee': (0.11, 0.11, 0.12), 'pants': (0.34, 0.43, 0.6), 'shoe': (0.95, 0.95, 0.93), 'sole': (0.62, 0.62, 0.64),
}
# 원본 메시 높이 비율(0=발바닥, 1=정수리)로 잰 경계: 그림 3면도에서 측정
HEM, SLEEVE, SHOE_TOP, SOLE, CHIN = 0.294, 0.42, 0.063, 0.014, 0.575


def _smooth_mask(m, ev, it=3):
    v = m.astype(np.float64)
    for _ in range(it):
        acc = v.copy(); cnt = np.ones(len(v))
        np.add.at(acc, ev[:, 0], v[ev[:, 1]]); np.add.at(cnt, ev[:, 0], 1)
        np.add.at(acc, ev[:, 1], v[ev[:, 0]]); np.add.at(cnt, ev[:, 1], 1)
        v = acc / cnt
    return v > 0.5


def _paint(me, co, proj, dom, ev):
    h = co[:, 2] / co[:, 2].max()
    lum = proj @ np.array([0.3, 0.55, 0.15])
    part = np.full(len(co), 'skin', dtype=object)
    head = np.isin(dom, ['head', 'neck']) & (h > CHIN)
    face = head & (co[:, 1] < co[:, 1].min() * 0.55) & (h < 0.8)
    dark = np.where(face, lum < 0.3, _smooth_mask(lum < 0.33, ev, 2))
    part[head & dark] = 'hair'
    part[head & (h > 0.86)] = 'hair'                     # 정수리는 늘 머리카락
    part[head & dark & (h < 0.615)] = 'skin'              # 턱 외곽선은 지운다
    part[face & dark & (h >= 0.615) & (h < 0.675)] = 'mouth'
    torso = np.isin(dom, ['hips', 'spine', 'chest', 'neck', 'head']) & ~head
    neck_skin = torso & (h > 0.545) & (np.hypot(co[:, 0], co[:, 1]) < 0.088)
    part[torso & (h >= HEM) & ~neck_skin] = 'tee'
    part[torso & (h < HEM)] = 'pants'
    arm_up = np.char.startswith(dom.astype(str), 'upperarm') | np.char.startswith(dom.astype(str), 'forearm')
    part[arm_up & (h >= SLEEVE)] = 'tee'
    leg = np.char.startswith(dom.astype(str), 'thigh') | np.char.startswith(dom.astype(str), 'shin') | np.char.startswith(dom.astype(str), 'foot')
    part[leg] = 'pants'
    part[leg & (h < SHOE_TOP)] = 'shoe'
    part[leg & (h < SOLE)] = 'sole'
    col = np.array([PALETTE[p] for p in part], dtype=np.float32)
    # 얼굴 앞면은 그림의 눈·눈썹·입 선을 그대로 쓴다
    return col


def _write_colors(me, col):
    vc = me.vertex_colors.new(name='Col')
    loop_v = np.zeros(len(me.loops), dtype=np.int64)
    me.loops.foreach_get('vertex_index', loop_v)
    rgba = np.concatenate([col[loop_v], np.ones((len(loop_v), 1), np.float32)], axis=1)
    vc.data.foreach_set('color', rgba.ravel())


def _material():
    m = bpy.data.materials.new('HeroVC'); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    nt.links.new(vc.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.7; b.inputs['Specular'].default_value = 0.12
    b.inputs['Subsurface'].default_value = 0.0
    m.diffuse_color = (0.8, 0.7, 0.65, 1)
    return m


def _seg_dist(p, a, b):
    ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(p - (a + t[:, None] * ab), axis=1)


def build(scene, outline_mat=None):
    """캐릭터 메시 + 뼈대를 만들고 (armature, mesh) 를 돌려준다. 원점=발바닥 가운데."""
    bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, 'hunyuan_shape.glb'))
    objs = [o for o in bpy.context.selected_objects if o.type == 'MESH']
    mesh = objs[0]; mesh.name = 'HeroMesh'
    for o in list(bpy.context.selected_objects):
        if o is not mesh and o.type != 'MESH':
            bpy.data.objects.remove(o)
    mesh.parent = None
    me = mesh.data
    W = mesh.matrix_world.copy()
    raw = np.array([tuple(W @ v.co) for v in me.vertices], dtype=np.float64)
    zmin = raw[:, 2].min(); cx = (raw[:, 0].min() + raw[:, 0].max()) / 2; cy = (raw[:, 1].min() + raw[:, 1].max()) / 2
    k = HEIGHT / (raw[:, 2].max() - zmin)

    def tr(p):
        return np.array([(p[0] - 0) * k, (p[1] - 0) * k, (p[2] - zmin) * k])

    co = np.stack([(raw[:, 0] - cx) * k, (raw[:, 1] - cy) * k, (raw[:, 2] - zmin) * k], axis=1)
    me.vertices.foreach_set('co', co.astype(np.float32).ravel())
    mesh.matrix_world = Matrix.Identity(4)
    me.update()
    nrm = np.array([tuple(v.normal) for v in me.vertices], dtype=np.float64)
    for p in me.polygons:
        p.use_smooth = True
    proj, ev = _project_colors(me, co, nrm)
    me.materials.clear(); me.materials.append(_material())

    # 뼈대
    arm_d = bpy.data.armatures.new('HeroRig')
    arm = bpy.data.objects.new('HeroRig', arm_d); scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = {}
    for name, (h, t, par, _) in BONES.items():
        b = arm_d.edit_bones.new(name)
        b.head = Vector(tr(h)); b.tail = Vector(tr(t)); b.roll = 0
        eb[name] = b
    for name, (_, _, par, _) in BONES.items():
        if par:
            eb[name].parent = eb[par]
    bpy.ops.object.mode_set(mode='OBJECT')

    # 가중치: 뼈 굵기를 뺀 거리로 부드럽게 나눈다
    names = list(BONES)
    d = np.stack([_seg_dist(co, tr(BONES[n][0]), tr(BONES[n][1])) - BONES[n][3] * k for n in names], axis=1)
    tau = 0.012
    w = np.exp(-(d - d.min(axis=1, keepdims=True)) / tau)
    keep = np.argsort(-w, axis=1)[:, :3]
    mask = np.zeros_like(w, dtype=bool); np.put_along_axis(mask, keep, True, axis=1)
    w = np.where(mask & (w > 0.02), w, 0); w /= w.sum(axis=1, keepdims=True)
    for j, n in enumerate(names):
        vg = mesh.vertex_groups.new(name=n)
        idx = np.nonzero(w[:, j])[0]
        for i in idx:
            vg.add([int(i)], float(w[i, j]), 'REPLACE')
    dom = np.array(names, dtype=object)[w.argmax(axis=1)]
    _write_colors(me, _paint(me, co, proj, dom, ev))
    mesh.parent = arm
    mod = mesh.modifiers.new('rig', 'ARMATURE'); mod.object = arm
    if outline_mat:
        me.materials.append(outline_mat)
        s = mesh.modifiers.new('outline', 'SOLIDIFY')
        s.thickness = 0.006; s.offset = 1.0; s.use_flip_normals = True; s.material_offset = 1
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'
    return arm, mesh


def _rot(arm, name, q_world):
    pb = arm.pose.bones[name]
    R = pb.bone.matrix_local.to_quaternion()
    pb.rotation_quaternion = R.inverted() @ q_world @ R


X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))


def run_pose(arm, ph, speed):
    """ph: 달리기 위상(라디안), speed: 0~1. 정면 -Y 기준. 왼쪽(L)=+X."""
    s = math.sin(ph); c = math.cos(ph)
    for side, sg in (('L', 1), ('R', -1)):
        ls = s * sg; lc = c * sg                       # 이 다리의 위상
        _rot(arm, f'thigh.{side}', Quaternion(X, -0.75 * ls * speed))
        knee = (0.15 + 1.25 * max(0.0, lc) ** 1.4) * speed
        _rot(arm, f'shin.{side}', Quaternion(X, knee))
        _rot(arm, f'foot.{side}', Quaternion(X, -0.25 * max(0.0, -lc) * speed))
        # 팔: 몸 쪽으로 모으고, 반대쪽 다리와 함께 흔들고, 팔꿈치를 굽힌다
        add = Quaternion(Y, sg * 0.22)
        _rot(arm, f'upperarm.{side}', Quaternion(X, 0.65 * ls * speed) @ add)
        _rot(arm, f'forearm.{side}', Quaternion(X, -0.95 * speed))
        _rot(arm, f'hand.{side}', Quaternion())
    _rot(arm, 'spine', Quaternion(X, -0.12 * speed))
    _rot(arm, 'chest', Quaternion(Z, 0.12 * s * speed))
    _rot(arm, 'hips', Quaternion(Z, -0.08 * s * speed))
    _rot(arm, 'neck', Quaternion(X, 0.06 * speed))
    _rot(arm, 'head', Quaternion())


def keyframe(arm, f):
    for pb in arm.pose.bones:
        pb.keyframe_insert('rotation_quaternion', frame=f)
