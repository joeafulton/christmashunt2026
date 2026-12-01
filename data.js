/**
 * OPTIONAL SHARED LEADERBOARD CONFIG
 * Leave `databaseURL` empty ("") to track progress locally on each phone only.
 * To sync all 3 teams live across iPhones on GitHub Pages:
 *   1. Create a free Firebase project and Realtime Database (start in test mode for game day).
 *   2. Paste your database URL below, e.g.:
 *      "https://your-project-default-rtdb.firebaseio.com"
 */
const LEADERBOARD_CONFIG = {
    databaseURL: ""
};

/**
 * SHARED LOCATIONS (1 - 5)
 * Program 5 NFC tags with:
 *   https://joeafulton.github.io/christmashunt2026/?tag=1
 *   ...through ?tag=5
 */
const LOCATIONS = {
    1: {
        label: "Location 1",
        desc: "Where morning brews and beans are ground, look near the warmth where mugs are found.",
        backupCode: "LOC1"
    },
    2: {
        label: "Location 2",
        desc: "Where plates are set and family dines, look underneath where wood aligns.",
        backupCode: "LOC2"
    },
    3: {
        label: "Location 3",
        desc: "Where coats and boots wait by the door, check low down near the hallway floor.",
        backupCode: "LOC3"
    },
    4: {
        label: "Location 4",
        desc: "Where remotes hide and movies play, look underneath where snacks might stay.",
        backupCode: "LOC4"
    },
    5: {
        label: "Location 5",
        desc: "Where towels fold in neat rows high, peek in the closet as you pass by.",
        backupCode: "LOC5"
    }
};

/**
 * TEAM CONFIGURATIONS
 * `route`: array of location IDs (1-5) in the order this team visits them.
 * After completing all items in `route`, teams advance to their dog collar finale.
 */
const TEAMS = {
    'N': {
        name: 'Team N',
        dogName: 'Maximin',
        dogImg: 'https://static0.footballfancastimages.com/wordpress/wp-content/uploads/2023/03/Newcastle-United-winger-Allan-Saint-Maximin-scaled.jpg',
        route: [3, 5, 2, 4, 1],
        finaleTagId: 'FINALE_N',
        finaleBackupCode: 'MAX99'
    },
    'E': {
        name: 'Team E',
        dogName: 'Moose',
        dogImg: 'https://i.pinimg.com/originals/3b/f5/22/3bf5227b77ccc7ca7a2ade6a13b7cff2.jpg',
        route: [2, 4, 5, 1, 3],
        finaleTagId: 'FINALE_E',
        finaleBackupCode: 'MOOSE99'
    },
    'O': {
        name: 'Team O',
        dogName: 'Manning',
        dogImg: 'https://cdn.profootballrumors.com/files/2019/01/Eli-Manning-featuredalala.jpg',
        route: [1, 4, 2, 3, 5],
        finaleTagId: 'FINALE_O',
        finaleBackupCode: 'MANNING99'
    }
};