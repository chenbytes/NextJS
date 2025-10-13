require('dotenv').config({ path: '.env.local' });
const mysql = require('mysql2/promise');

const breedDescriptions = {
  'affenpinscher': 'A small, monkey-like terrier breed known for their curious and playful personality.',
  'african': 'Also known as the Basenji, this is a hunting dog breed from Central Africa. They are known for not barking.',
  'airedale': 'The largest of the terrier breeds, often called the "King of Terriers". They are intelligent and versatile.',
  'akita': 'A large spitz breed of dog originating from Japan. They are loyal, courageous, and dignified.',
  'appenzeller': 'A medium-size herding dog breed from Switzerland, known for their tricolored coat and energetic nature.',
  'australian': 'Refers to various Australian breeds including the Australian Shepherd, known for their intelligence and herding abilities.',
  'basenji': 'An ancient hunting dog breed from Central Africa. They are known for not barking and their cat-like cleanliness.',
  'beagle': 'A medium-sized hound breed known for their excellent sense of smell and friendly disposition.',
  'bluetick': 'A breed of coonhound known for their distinctive blue-mottled coat and excellent hunting abilities.',
  'borzoi': 'A large sighthound breed originally bred for hunting wolves in Russia. They are elegant and graceful.',
  'bouvier': 'A herding dog breed from Belgium, known for their strength and protective nature.',
  'boxer': 'A medium to large, short-haired breed known for their playful nature and strong build.',
  'brabancon': 'One of the three Belgian Griffon breeds, small toy dogs with a distinctive beard and mustache.',
  'briard': 'A large herding breed from France, known for their long, wavy coat and loyal nature.',
  'buhund': 'A spitz-type breed from Norway, originally used for herding and guarding.',
  'bulldog': 'A medium-sized breed known for their wrinkled face, pushed-in nose, and gentle disposition.',
  'bullterrier': 'A breed known for their distinctive egg-shaped head and playful, mischievous personality.',
  'cattledog': 'Refers to breeds like the Australian Cattle Dog, known for their herding abilities and high energy.',
  'chihuahua': 'The smallest dog breed in the world, known for their big personality in a tiny package.',
  'chow': 'An ancient breed from China, known for their lion-like appearance and blue-black tongue.',
  'clumber': 'A type of spaniel breed, the largest of the spaniels, known for their gentle and calm nature.',
  'cockapoo': 'A crossbreed between a Cocker Spaniel and a Poodle, known for their friendly nature and low-shedding coat.',
  'collie': 'A herding breed known for their intelligence and loyalty, made famous by the character Lassie.',
  'coonhound': 'A type of scent hound developed for hunting raccoons, known for their endurance and tracking ability.',
  'corgi': 'A small herding breed from Wales, known for their short legs and fox-like appearance.',
  'cotondetulear': 'A small breed from Madagascar, known for their cotton-like white coat and cheerful personality.',
  'dachshund': 'Also known as wiener dogs, they were originally bred to hunt badgers in their burrows.',
  'dalmatian': 'Known for their distinctive black or brown spots on a white coat, originally bred as carriage dogs.',
  'dane': 'Refers to the Great Dane, one of the largest dog breeds, known for their gentle giant personality.',
  'deerhound': 'A large sighthound breed originally bred for hunting red deer in Scotland.',
  'dhole': 'A wild dog species from Asia, not typically kept as pets.',
  'dingo': 'A wild dog native to Australia, not a domestic breed.',
  'doberman': 'A medium-large breed known for their loyalty, intelligence, and protective nature.',
  'elkhound': 'A spitz breed from Norway, originally bred for hunting elk and other large game.',
  'entlebucher': 'A medium-sized herding breed from Switzerland, the smallest of the Swiss Mountain Dogs.',
  'eskimo': 'Refers to the American Eskimo Dog, a spitz breed known for their white fluffy coat.',
  'finnish': 'Could refer to several Finnish breeds like the Finnish Lapphund or Finnish Spitz.',
  'frise': 'Refers to the Bichon Frise, a small breed known for their fluffy white coat and cheerful personality.',
  'germanshepherd': 'A large herding breed known for their versatility, intelligence, and loyalty.',
  'giant': 'Could refer to various giant breeds like the Giant Schnauzer.',
  'golden': 'Refers to the Golden Retriever, known for their friendly nature and beautiful golden coat.',
  'gordon': 'Refers to the Gordon Setter, a large sporting breed known for their black and tan coat.',
  'greatdane': 'One of the largest dog breeds, known for their gentle and friendly nature despite their size.',
  'greyhound': 'A large sighthound breed known for their speed and gentle, quiet nature.',
  'groenendael': 'One of the four Belgian Shepherd varieties, known for their black coat and herding abilities.',
  'havanese': 'The national dog of Cuba, a small breed known for their silky coat and outgoing personality.',
  'hound': 'A general term for breeds developed for hunting, known for their scenting or sight abilities.',
  'husky': 'A medium-sized working breed known for their endurance and ability to work in cold climates.',
  'irish': 'Could refer to various Irish breeds like the Irish Setter or Irish Wolfhound.',
  'italian': 'Could refer to the Italian Greyhound, a small sighthound breed.',
  'japanese': 'Could refer to various Japanese breeds like the Shiba Inu or Akita.',
  'keeshond': 'A medium-sized spitz breed from the Netherlands, known for their fox-like appearance.',
  'kelpie': 'An Australian herding breed known for their intelligence and work ethic.',
  'komondor': 'A large Hungarian breed known for their distinctive corded coat that resembles dreadlocks.',
  'kuvasz': 'A large Hungarian breed originally bred to guard livestock.',
  'labrador': 'One of the most popular breeds, known for their friendly nature and excellent swimming ability.',
  'leonberg': 'A large breed from Germany, known for their lion-like mane and gentle nature.',
  'lhasa': 'Refers to the Lhasa Apso, a small breed from Tibet originally bred as palace guards.',
  'malamute': 'A large Arctic breed known for their strength and endurance in sledding.',
  'malinois': 'One of the four Belgian Shepherd varieties, known for their intelligence and work in law enforcement.',
  'maltese': 'A small toy breed known for their long, silky white coat and gentle nature.',
  'mastiff': 'A large, powerful breed known for their protective nature and massive size.',
  'mexicanhairless': 'Also known as Xoloitzcuintli, an ancient breed that comes in hairless and coated varieties.',
  'mix': 'Mixed breed dogs, often called mutts, combining traits from multiple breeds.',
  'mountain': 'Could refer to various mountain dog breeds like the Bernese Mountain Dog.',
  'newfoundland': 'A large working breed known for their swimming ability and gentle, patient nature.',
  'norwegian': 'Could refer to various Norwegian breeds like the Norwegian Elkhound.',
  'otterhound': 'A large scent hound originally bred for hunting otters.',
  'ovcharka': 'Refers to Caucasian Shepherd Dogs, large guardian breeds from the Caucasus region.',
  'papillon': 'A small spaniel breed known for their butterfly-like ears and elegant appearance.',
  'pekinese': 'A toy breed from China, originally bred to be companions for Chinese emperors.',
  'pembroke': 'Refers to the Pembroke Welsh Corgi, distinguished from the Cardigan Corgi by their docked tail.',
  'pointer': 'A sporting breed known for their ability to point at game birds.',
  'pomeranian': 'A small spitz breed known for their fluffy coat and bold personality.',
  'poodle': 'A highly intelligent breed that comes in three sizes, known for their curly, hypoallergenic coat.',
  'pug': 'A small breed with a wrinkled face and curly tail, known for their charming and mischievous personality.',
  'pyrenees': 'Refers to the Great Pyrenees, a large breed originally bred to guard sheep.',
  'redbone': 'A type of coonhound known for their red coat and excellent hunting abilities.',
  'retriever': 'A group of sporting breeds bred to retrieve waterfowl, known for their gentle mouths.',
  'ridgeback': 'Refers to the Rhodesian Ridgeback, known for the distinctive ridge of hair on their back.',
  'rottweiler': 'A large, powerful breed originally bred to drive cattle and guard property.',
  'saluki': 'An ancient sighthound breed from the Middle East, known for their grace and endurance.',
  'samoyed': 'A medium-sized spitz breed known for their white fluffy coat and smiling expression.',
  'schipperke': 'A small Belgian breed originally bred to guard canal boats.',
  'schnauzer': 'A breed that comes in three sizes, known for their distinctive beard and eyebrows.',
  'scottish': 'Could refer to various Scottish breeds like the Scottish Terrier.',
  'setter': 'A group of sporting breeds known for their ability to set or point at game birds.',
  'sheepdog': 'Breeds developed for herding sheep, known for their intelligence and work ethic.',
  'shiba': 'Refers to the Shiba Inu, a small Japanese breed known for their fox-like appearance and independent nature.',
  'shihtzu': 'A small toy breed from Tibet, known for their long, flowing coat and friendly personality.',
  'spaniel': 'A group of sporting breeds originally bred for flushing and retrieving game.',
  'springer': 'Refers to the English Springer Spaniel, known for their energy and hunting abilities.',
  'stbernard': 'A giant breed from Switzerland, famous for alpine rescues and their gentle nature.',
  'terrier': 'A group of breeds originally bred to hunt vermin, known for their tenacious and energetic nature.',
  'vizsla': 'A medium-sized sporting breed from Hungary, known for their golden rust coat and high energy.',
  'weimaraner': 'A large sporting breed known for their distinctive gray coat and striking blue eyes.',
  'whippet': 'A medium-sized sighthound breed known for their speed and gentle, quiet nature.',
  'wolfhound': 'Refers to the Irish Wolfhound, one of the tallest dog breeds.'
};

async function populateDescriptions() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DATABASE_HOST || "localhost",
      user: process.env.DATABASE_USER || "root",
      password: process.env.DATABASE_PASSWORD || "",
      database: process.env.DATABASE_NAME || "jack",
    });

    console.log('Connected to database');

    // Create table if it doesn't exist
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS dogs_description (
        id INT AUTO_INCREMENT PRIMARY KEY,
        breeds VARCHAR(255) NOT NULL UNIQUE,
        description TEXT NOT NULL
      )
    `);

    console.log('Table created/verified');

    // Insert descriptions
    for (const [breed, description] of Object.entries(breedDescriptions)) {
      try {
        await connection.execute(
          'INSERT INTO dogs_description (breeds, description) VALUES (?, ?) ON DUPLICATE KEY UPDATE description = VALUES(description)',
          [breed, description]
        );
        console.log(`Inserted/Updated: ${breed}`);
      } catch (error) {
        console.error(`Error inserting ${breed}:`, error.message);
      }
    }

    console.log('All descriptions populated successfully!');

  } catch (error) {
    console.error('Database error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

populateDescriptions();