"""Photo paths are built in the browser by assets/js/main.js, not written out in links."""
import json
import re

JOURNEY = 'assets/data/journey.json'
STAGES = 'assets/img/journey/stages/'


def photo_paths(data):
    """Use exactly the same numbering as the Journey Map lightbox."""
    stops = json.loads(data)['stops']
    if not isinstance(stops, list) or not stops:
        raise ValueError('Missing Journey Map stops')
    paths = set()
    for stop in stops:
        count = stop.get('photos', 0)
        if type(count) is not int or count < 0:
            raise ValueError('Invalid photo count in journey.json')
        if count:
            slug = stop['slug']
            if not re.fullmatch(r'[a-zA-Z0-9_-]+', slug):
                raise ValueError(f'Invalid photo folder {slug!r}')
            paths.update(f'{STAGES}{slug}/{i:03d}.webp' for i in range(1, count + 1))
    if not paths:
        raise ValueError('Empty Journey Map gallery. Check journey.json before updating the backup.')
    return paths


def check_photo(name, data):
    """Reject error pages, short responses and broken WebP containers."""
    if (len(data) < 30 or data[:4] != b'RIFF' or data[8:12] != b'WEBP'
            or data[12:16] not in (b'VP8 ', b'VP8L', b'VP8X')
            or int.from_bytes(data[4:8], 'little') + 8 != len(data)
            or not 0 < int.from_bytes(data[16:20], 'little') <= len(data) - 20):
        raise ValueError(f'Invalid or incomplete WebP photo: {name}')
