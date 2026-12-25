/**
 * What each bat photo shows, in words: for people using a screen reader, for
 * Google Images, and for AI tools that read the page without opening the photo.
 *
 * Keyed by file name, because the same photo is stored under several addresses.
 * Written by looking at the photos: describe only what can be seen. A photo
 * without a line here falls back to the name of the bat.
 */
const PHOTO_ALTS: Record<string, string> = {
    // Legacy Edition 1.0
    'photo_6078080698049826391_w.jpg': 'Front of a Legacy Edition 1.0 hard tennis bat with a black grip, held up beside a lake in Kashmir',
    'photo_6078080698049826392_w.jpg': 'Legacy Edition 1.0 bats on grass, two showing the scooped back with drilled shoulders and two showing the face',
    'photo_6078080698049826393_w.jpg': 'Close-up of the faces and thick edges of four Legacy Edition 1.0 bats on grass',
    'photo_6078080698049826394_w.jpg': 'Four Legacy Edition 1.0 bats lying side by side on grass, faces up',
    'photo_6078080698049826395_w.jpg': 'Front of a Legacy Edition 1.0 bat leaning on a wooden post, with a lake and a hill behind it',
    'photo_6078080698049826396_w.jpg': 'Back of a Legacy Edition 1.0 bat showing the long scoop and drilled shoulders, with Kashmir Willow written near the toe',
    'photo_6078080698049826397_w.jpg': 'Back of a Legacy Edition 1.0 bat held upright on wooden planks, showing the scoop and drilled shoulders',
    'photo_6078080698049826398_w.jpg': 'Front of a Legacy Edition 1.0 bat held upright beside a lake, showing the straight grains of the Kashmir willow',

    // Legacy Edition 2.0
    'photo_6078080698049826302_w.jpg': 'Back of a Legacy Edition 2.0 hard tennis bat with its shallow ramp scoop, beside the front of a second one',
    'photo_6078080698049826303_w.jpg': 'Front faces of two Legacy Edition 2.0 bats on grass, one with a yellow toe guard',
    'photo_6078080698049826304_w.jpg': 'Backs of two Legacy Edition 2.0 bats showing the ramp scoop and Wular lettering',
    'photo_6078080698049826305_w.jpg': 'Toe of a Legacy Edition 2.0 bat with its yellow toe guard, held towards the camera',
    'photo_6078080698049826306_w.jpg': 'Side view of two Legacy Edition 2.0 bats showing the thick edges and the curve of the blade',

    // Bahubali Edition
    'photo_6078080698049826381_w.jpg': 'Four Bahubali Edition hard tennis bats with red grips on grass, three on their edge and one face up',
    'photo_6078080698049826379_w.jpg': 'Close-up of the thick edges of Bahubali Edition bats with Bahubali lettering on the side',
    'photo_6078080698049826380_w.jpg': 'Edges and faces of Bahubali Edition bats with red bands, close up',
    'photo_6078080698049826382_w.jpg': 'Bahubali Edition bats seen from the handle end, with red grips and red and black stickers',
    'photo_6078080698049826383_w.jpg': 'Scooped backs of Bahubali Edition bats seen from the toe, one with a red toe guard',
    'photo_6078080698049826385_w.jpg': 'Backs of four Bahubali Edition bats showing the long scoop and drilled shoulders',

    // AK-47 Edition
    'IMG_7834.JPG': 'A hand holding an AK-47 Edition soft tennis bat side-on to show its edge, with four more bats face up on grass',
    'IMG_7831.JPG': 'Front faces of five AK-47 Edition soft tennis bats with black grips on grass',
    'IMG_7836.JPG': 'Five AK-47 Edition bats on grass, two showing the scooped back and three turned side-on',
    'IMG_7837.JPG': 'Close-up of the scoop and drilled holes on the back of an AK-47 Edition bat',
    'IMG_7838.JPG': 'Scooped and drilled backs of several AK-47 Edition bats, close up',
    'IMG_7899.JPG': 'Backs of five AK-47 Edition bats showing the scoops cut into the willow',
    'IMG_7900.JPG': 'Backs and edges of AK-47 Edition bats, with AK-47 Edition written on the edge',

    // Leather ball bat
    'IMG_8444.PNG': 'Front of a Wular Sports leather ball bat with a white grip, standing beside a lake with hills behind it',
    'IMG_3479.JPG': 'Plain face of a leather ball bat showing the straight grains of its Kashmir willow, in front of a stone wall',
    'IMG_3480.JPG': 'Side view of a leather ball bat showing the curve of the blade',
    'IMG_3481.JPG': 'Back of a leather ball bat with a full spine and no scoop',
    'IMG_3628.JPG': 'Two leather ball bats standing by a tree, one of them side-on',
    'IMG_3629.JPG': 'Two leather ball bats standing by a tree, one with Wular stickers on the face',
    'IMG_3630.JPG': 'Fronts of two leather ball bats standing by a tree, one with stickers and one plain',

    // Knight Edition
    'whatsapp-image-2026-10-26-at-12.41.11-pm-JFMNDXJCijmcvrfPKGNyGYEGJzrE7s.jpg': 'Front and back of the Knight Edition hard tennis bat on grass: white grips, an arch-shaped scoop and a drilled back',
    'whatsapp-image-2026-10-26-at-12.41.11-pm-1--5PUv8uSpzmHHgydjv4ibpeYs9CjPoP.jpg': 'Knight Edition bats side by side, one showing the front and one showing the back',
    'whatsapp-image-2026-10-26-at-12.41.13-pm-1--SOIhAcKlQupz53wRDYkOTGqt6lqbej.webp': 'Close-up of the Knight Edition stickers on the face of the bat',
    'whatsapp-image-2026-10-26-at-12.41.12-pm-1--R3QvLJWpLu3hAtAAGpKgtGhJW3bRKa.webp': 'Front and thick edge of the Knight Edition bat, with Wular Sports written on the side',
    'whatsapp-image-2026-10-26-at-12.41.12-pm-JHQnxmtL23EHPVF13IqJo3msmSl8HG.webp': 'Close-up of the face and the drilled back of the Knight Edition bat',
    'whatsapp-image-2026-10-26-at-12.41.14-pm-1--jEUS3RSfnur8imSLxFwZl2RTTg5yRZ.jpg': 'Backs of two Knight Edition bats showing the arch scoop and six drilled holes',
    'whatsapp-image-2026-10-26-at-12.41.14-pm-IPraP9f9cMt86PKvwd2DlI8HZG0OnO.jpg': 'Side view of Knight Edition bats showing the thick edges and the curve of the blade',
    'whatsapp-image-2026-10-26-at-12.41.13-pm-KAn7IcjNwxNVUxiI8JZ5LDFKRvAnrW.jpg': 'Front faces of two Knight Edition bats',
    'whatsapp-image-2026-10-26-at-12.41.12-pm-2--cBem3UfmMaWcz3C6cfElkbqOnwzBzV.jpg': 'Front and side view of the Knight Edition bat',
    'knight-edition-front-back.jpg': 'Front and back of the Knight Edition hard tennis bat, showing the arch scoop and drilled back',
};

/** Description of a photo from its address (any of them), or the fallback when it has none */
export const photoAlt = (src: string, fallback: string): string =>
    PHOTO_ALTS[src.split(/[?#]/)[0].split('/').pop() || ''] || fallback;
