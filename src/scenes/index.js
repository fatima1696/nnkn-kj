import { MajlisScene } from './MajlisScene.js';
import { RingsScene } from './RingsScene.js';
import { FarmScene } from './FarmScene.js';
import { ClinicScene } from './ClinicScene.js';
import { CityHighwayScene } from './CityHighwayScene.js';
import { DocumentScene } from './DocumentScene.js';
import { PrayerScene } from './PrayerScene.js';

export function createSceneRegistry(rootScene) {
  const registry = {
    majlis: new MajlisScene(),
    rings: new RingsScene(),
    farm: new FarmScene(),
    clinic: new ClinicScene(),
    city_highway: new CityHighwayScene(),
    document: new DocumentScene(),
    prayer: new PrayerScene()
  };

  Object.values(registry).forEach((s) => {
    s.group.visible = false;
    rootScene.add(s.group);
  });

  return registry;
}
