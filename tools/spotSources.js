import { lonlat, ORIGIN } from './coordinates.js';

export function sourceLinks([x,z], place) {
  const [lon,lat] = lonlat(x,z), query = encodeURIComponent(place+' Knoxville');
  const bbox = [...lonlat(x-150,z+150),...lonlat(x+150,z-150)].join(',');
  const east = Math.round(ORIGIN.easting+x), north = Math.round(ORIGIN.northing-z);
  const box = [east-90,north-90,east+90,north+90].join(',');
  const naip = id => 'https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/'+box+
    '/600x600.png?collection=naip&item=tn_m_3508301_ne_17_'+id+'&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917';
  return {
    commons: 'https://commons.wikimedia.org/w/api.php?action=query&format=json&list=geosearch&gsnamespace=6&gsradius=400&gslimit=50&gscoord='+lat+'%7C'+lon,
    panoramax: 'https://api.panoramax.xyz/api/search?bbox='+bbox+'&limit=30',
    photos: 'https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search='+query,
    knoxLibrary: 'https://cmdc.knoxlib.org/digital/search/searchterm/'+encodeURIComponent(place),
    congress: 'https://www.loc.gov/pictures/search/?q='+query,
    aerial2025: naip('030_20251011'), aerial2023: naip('060_20230411_20240104')
  };
}

// Discovery only. Check the viewpoint, date and licence before using a photo.
export async function photoLeads(links, get = fetch) {
  const results = {};
  await Promise.all(['commons','panoramax'].map(async key => {
    try {
      const response = await get(links[key], {
        signal: AbortSignal.timeout(15000),
        headers: { 'User-Agent':'Knox3D/1.0 (https://github.com/tomvonclef/knox3d)' }
      });
      if (!response.ok) throw Error('HTTP '+response.status);
      const data = await response.json();
      if (data.error) throw Error(data.error.info || data.error.code);
      results[key] = key === 'commons' ? data.query.geosearch.map(row => ({
        title:row.title, distance:row.dist, url:'https://commons.wikimedia.org/?curid='+row.pageid
      })) : data.features.map(f => ({ id:f.id, date:f.properties.datetime, location:f.geometry.coordinates, bearing:f.properties["view:azimuth"], licence:f.properties.license, full:f.assets?.hd?.href, url:f.assets?.thumb?.href || f.assets?.sd?.href }));
    } catch (e) { results[key] = { error:e.message }; }
  }));
  return results;
}
