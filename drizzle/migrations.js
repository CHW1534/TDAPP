// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_bright_butterfly.sql';
import m0001 from './0001_lame_boomer.sql';
import m0002 from './0002_violet_pepper_potts.sql';
import m0003 from './0003_bitter_gunslinger.sql';
import m0004 from './0004_clammy_king_cobra.sql';
import m0005 from './0005_special_mac_gargan.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003,
m0004,
m0005
    }
  }
  