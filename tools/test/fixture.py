"""Test verisi — tamamen uydurma personel. Gerçek ekip verisi depoya konmaz."""
import json, datetime
STAFF = [
    ('deniz', 'Deniz Aydın', 'Receptionist', 'elia', '2023-04-17', 28),
    ('selin', 'Selin Kaya', 'Supervisor', 'ortunc', '2021-05-02', 52),
    ('emre', 'Emre Yıldız', 'Receptionist', 'ortunc', '2024-01-08', 14),
    ('ayla', 'Ayla Demir', 'Vardiya Amiri', 'ortunc', '2019-03-11', 96),
    ('kaan', 'Kaan Polat', 'Receptionist', 'ortunc', '2025-10-27', 0),
    ('melis', 'Melis Arslan', 'Receptionist', 'elia', '2022-07-15', 40),
    ('burak', 'Burak Şahin', 'Receptionist', 'elia', '2025-12-01', 0),
    ('nur', 'Nur Çelik', 'Masöz', 'spa', '2024-04-01', 14),
]
TR = str.maketrans('çğıöşüÇĞİÖŞÜ', 'cgiosuCGIOSU')
def key(n): return n.translate(str.maketrans({'i': 'I', 'ı': 'I', 'İ': 'I'})).upper()
def db(weeks_back=6, weeks_fwd=1, today=None):
    today = today or datetime.date.today()
    mon = today - datetime.timedelta(days=today.weekday())
    staff = {}
    for i, (sid, name, role, home, start, ap) in enumerate(STAFF):
        staff[sid] = dict(id=sid, name=name, key=key(name), role=role, home=home, start=start, ap=ap, ord=i + 1,
                          fm=[], use=[], debt=[], yl=[], adj={}, status='active', exit=None)
    staff['deniz']['fm'] = [dict(d=str(mon - datetime.timedelta(days=200)), h=3, src='Önceki kayıt')]
    pat = ['08:00-16:00', '08:00-16:00', '16:00-24:00', 'OFF', '08:00-16:00', 'Y-İZİN', '08:00-16:00']
    weeks = {}
    for k in range(-weeks_back, weeks_fwd + 1):
        w = mon + datetime.timedelta(days=7 * k)
        cells = {}
        for j, (sid, _, _, home, start, _) in enumerate(STAFF):
            if start > str(w + datetime.timedelta(days=6)): continue
            row = [pat[(i + j) % 7] if sid != 'deniz' else pat[i] for i in range(7)]
            if sid != 'deniz': row = [('08:00-16:00' if r == 'Y-İZİN' else r) for r in row]
            cells[sid] = [dict(raw=r, loc=home) for r in row]
        weeks[str(w)] = dict(src='plan', pub=True, cells=cells)
    return dict(staff=staff, weeks=weeks, reqs={}, dismissed={}, meta={}, noInit=True)
SET_JS = "d=>localStorage.setItem('turno.db.v1',JSON.stringify(d))"
