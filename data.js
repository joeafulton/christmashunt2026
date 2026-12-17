/**
 * OPTIONAL SHARED LEADERBOARD CONFIG
 * Leave `databaseURL` empty ("") to track progress locally on each phone only.
 * To sync all 3 teams live across iPhones on GitHub Pages:
 *   1. Create a free Firebase project and Realtime Database (start in test mode for game day).
 *   2. Paste your database URL below, e.g.:
 *      "https://your-project-default-rtdb.firebaseio.com"
 */
const LEADERBOARD_CONFIG = {
    databaseURL: "https://christmas-hunt-2026-75f05-default-rtdb.firebaseio.com/"
};

/**
 * SHARED LOCATIONS (1 - 9)
 * Program 9 NFC tags with:
 *   https://joeafulton.github.io/christmashunt2026/?tag=1
 *   ...through ?tag=9
 */
const LOCATIONS = {
    1: {
        label: "Patagonia",
        desc: "A famous outdoor clothing brand shares its name with the place we roamed in '23. Find the frame where the mountains touch the sky.",
        backupCode: "7K9P"
    },
    2: {
        label: "Gus Hiding Spot",
        desc: "Check the feline panic room. (Bring a step stool).",
        backupCode: "4R2X"
    },
    3: {
        label: "Weight Set",
        desc: "Go to the lowest level, where guests rest their heads, and search the equipment designed for hypertrophy.",
        backupCode: "9V5N"
    },
    4: {
        label: "Guest Bathroom Shower",
        desc: "Where morning fog rolls in without a cloud in the sky, and shiny new fixtures await a crowd. Step behind the glass to wash away your doubts.",
        backupCode: "6B3H"
    },
    5: {
        label: "Practice Soccer Field",
        desc: "Before you were adults, you were athletes and I was the guy with the whistle and the clipboard. Head back to the pitch where grass stains were earned.",
        backupCode: "2F8T"
    },
    6: {
        label: "Gus Nap Spot",
        desc: "Before you exit to the backyard from the lower level, inspect the cushioned tower where a certain feline has recently taken up residence. (If you’re drawing a blank, check your text messages for photographic evidence).",
        backupCode: "8M4G"
    },
    7: {
        label: "LED Christmas Tree",
        desc: "Step outside into the winter chill to find a towering evergreen that never drops a needle. Powered by pixels instead of photosynthesis, your next clue awaits at the base of the backyard’s brightest newcomer.",
        backupCode: "3W7C"
    },
    8: {
        label: "Gus Cat Door",
        desc: "Every cat deserves a little privacy for his business. Head down to the storage room where Gus does his dirty work, open the big door, and look low on the inside near his personal entryway.",
        backupCode: "5J2P"
    },
    9: {
        label: "Cars",
        desc: "Head out to the driveway and locate the metal nameplate you never actually see while you're driving. You will find your next step waiting right on your own rear bumper.",
        backupCode: "9D6V"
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
        route: [1, 6, 5, 2, 7, 3, 9, 4, 8],
        finaleTagId: 'FINALE_N',
        finaleBackupCode: 'MAX99'
    },
    'E': {
        name: 'Team E',
        dogName: 'Moose',
        dogImg: 'https://i.pinimg.com/originals/3b/f5/22/3bf5227b77ccc7ca7a2ade6a13b7cff2.jpg',
        route: [3, 7, 1, 8, 5, 4, 2, 9, 6],
        finaleTagId: 'FINALE_E',
        finaleBackupCode: 'MOOSE99'
    },
    'O': {
        name: 'Team O',
        dogName: 'Manning',
        dogImg: 'https://cdn.profootballrumors.com/files/2019/01/Eli-Manning-featuredalala.jpg',
        route: [7, 4, 9, 3, 6, 5, 8, 1, 2],
        finaleTagId: 'FINALE_O',
        finaleBackupCode: 'MANNING99'
    }
};