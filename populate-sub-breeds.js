const mysql = require("mysql2/promise");
require("dotenv").config({ path: ".env.local" });

const createConnection = async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DATABASE_HOST || "localhost",
      user: process.env.DATABASE_USER || "root",
      password: process.env.DATABASE_PASSWORD || "",
      database: process.env.DATABASE_NAME || "jack",
    });
    return connection;
  } catch (error) {
    console.error("Database connection error:", error);
    throw error;
  }
};

const breedDescriptions = [
  // Main breeds (these might already exist)
  { breeds: "affenpinscher", sub_breed: "", description: "Small, monkey-like toy dog breed from Germany. Known for their distinctive beard and mustache." },
  { breeds: "afghan", sub_breed: "", description: "Elegant sighthound with long, silky coat. Originally bred for hunting in Afghanistan's mountains." },
  { breeds: "basset", sub_breed: "", description: "Short-legged hound breed known for excellent scenting ability and gentle temperament." },
  { breeds: "beagle", sub_breed: "", description: "Medium-sized hound dog bred for hunting hare. Known for their friendly nature and excellent nose." },
  { breeds: "bluetick", sub_breed: "", description: "American coonhound breed known for their distinctive blue and black speckled coat." },
  { breeds: "borzoi", sub_breed: "", description: "Large Russian sighthound originally bred for hunting wolves. Elegant and graceful runners." },
  { breeds: "bouvier", sub_breed: "", description: "Large herding dog from Belgium. Originally used for cattle herding and farm work." },
  { breeds: "boxer", sub_breed: "", description: "Medium to large working dog developed in Germany. Known for their playful nature and strong build." },
  { breeds: "brabancon", sub_breed: "", description: "Small Belgian toy dog breed, part of the Brussels Griffon family." },
  { breeds: "briard", sub_breed: "", description: "Large French herding dog with long, wavy coat. Known for their loyalty and protective nature." },
  { breeds: "bulldog", sub_breed: "", description: "Medium-sized muscular dog with distinctive pushed-in nose. Originally bred for bull-baiting." },
  { breeds: "bullterrier", sub_breed: "", description: "Distinctive egg-shaped head breed. Originally developed for dog fighting but now family companions." },
  { breeds: "cairn", sub_breed: "", description: "Small Scottish terrier breed. Hardy working dogs originally used for hunting small game." },
  { breeds: "chihuahua", sub_breed: "", description: "World's smallest dog breed, named after Mexican state. Alert and confident despite tiny size." },
  { breeds: "chow", sub_breed: "", description: "Ancient Chinese breed with distinctive blue-black tongue and lion-like appearance." },
  { breeds: "clumber", sub_breed: "", description: "Largest of the spaniel breeds. Originally bred for hunting in heavy cover." },
  { breeds: "cockapoo", sub_breed: "", description: "Crossbreed between Cocker Spaniel and Poodle. Known for their friendly nature and low-shedding coat." },
  { breeds: "collie", sub_breed: "", description: "Herding dog breed from Scotland. Famous for intelligence and loyalty, popularized by Lassie." },
  { breeds: "coonhound", sub_breed: "", description: "American hunting dog bred for tracking and treeing raccoons. Excellent scenting ability." },
  { breeds: "corgi", sub_breed: "", description: "Short-legged herding dog from Wales. Despite small size, originally used to herd cattle." },
  { breeds: "dachshund", sub_breed: "", description: "Long-bodied, short-legged breed originally bred to hunt badgers in their dens." },
  { breeds: "dalmatian", sub_breed: "", description: "Distinctive spotted breed originally used as carriage dogs. Known for their endurance and unique coat." },
  { breeds: "dane", sub_breed: "", description: "Giant breed known as gentle giants. Originally bred in Germany for hunting wild boar." },
  { breeds: "deerhound", sub_breed: "", description: "Large Scottish sighthound bred for hunting red deer. Gentle and dignified temperament." },
  { breeds: "dhole", sub_breed: "", description: "Wild dog species from Asia, also known as the Asian wild dog or red dog." },
  { breeds: "dingo", sub_breed: "", description: "Wild dog native to Australia. Not actually a domestic dog breed but a separate species." },
  { breeds: "doberman", sub_breed: "", description: "Large working dog breed developed by Karl Dobermann in Germany. Known for intelligence and loyalty." },
  { breeds: "elkhound", sub_breed: "", description: "Spitz-type dog from Norway originally used for hunting elk and other large game." },
  { breeds: "entlebucher", sub_breed: "", description: "Smallest of the Swiss Mountain Dogs. Originally bred for herding cattle in Switzerland." },
  { breeds: "eskimo", sub_breed: "", description: "Spitz-type dog breed known for their thick double coat and Arctic heritage." },
  { breeds: "finnish", sub_breed: "", description: "Spitz-type breed from Finland, known for their fox-like appearance and hunting ability." },
  { breeds: "frise", sub_breed: "", description: "Small breed with fluffy, curly white coat. Known for their cheerful and playful personality." },
  { breeds: "germanshepherd", sub_breed: "", description: "Large herding breed from Germany. Highly intelligent and versatile working dog." },
  { breeds: "greyhound", sub_breed: "", description: "Ancient sighthound breed and fastest dog breed. Originally bred for coursing game." },
  { breeds: "groenendael", sub_breed: "", description: "Belgian Shepherd variety with long black coat. Intelligent herding and working dog." },
  { breeds: "havanese", sub_breed: "", description: "Small toy breed and national dog of Cuba. Known for their silky coat and friendly nature." },
  { breeds: "hound", sub_breed: "", description: "Group of hunting dogs that hunt by scent or sight. Includes many specialized hunting breeds." },
  { breeds: "husky", sub_breed: "", description: "Spitz-type working dog bred for sledding in Arctic conditions. High energy and endurance." },
  { breeds: "keeshond", sub_breed: "", description: "Medium-sized spitz breed from Netherlands. Known for their fox-like face and plush coat." },
  { breeds: "kelpie", sub_breed: "", description: "Australian herding dog breed. Highly intelligent and energetic working dog." },
  { breeds: "komondor", sub_breed: "", description: "Large Hungarian livestock guardian with distinctive corded coat resembling a mop." },
  { breeds: "kuvasz", sub_breed: "", description: "Large Hungarian livestock guardian dog. White coat and strong protective instincts." },
  { breeds: "labrador", sub_breed: "", description: "Most popular dog breed worldwide. Originally bred as fishing dog in Newfoundland." },
  { breeds: "leonberg", sub_breed: "", description: "Giant breed from Germany. Gentle giants originally bred as companion dogs for royalty." },
  { breeds: "lhasa", sub_breed: "", description: "Small breed from Tibet originally bred as palace sentinel dogs. Long, flowing coat." },
  { breeds: "malamute", sub_breed: "", description: "Large Arctic sled dog breed from Alaska. Built for strength and endurance in harsh conditions." },
  { breeds: "malinois", sub_breed: "", description: "Belgian Shepherd variety. Highly intelligent working dog often used in police and military." },
  { breeds: "maltese", sub_breed: "", description: "Ancient toy breed with long, silky white coat. Known for their gentle and fearless nature." },
  { breeds: "mastiff", sub_breed: "", description: "Ancient giant breed originally used as guard dogs and war dogs. Gentle giants with protective nature." },
  { breeds: "mexicanhairless", sub_breed: "", description: "Ancient hairless breed from Mexico, also known as Xoloitzcuintli. Sacred to the Aztecs." },
  { breeds: "mix", sub_breed: "", description: "Mixed breed dogs combining traits from multiple breeds. Often healthier due to genetic diversity." },
  { breeds: "newfoundland", sub_breed: "", description: "Giant working dog bred for water rescue. Excellent swimmers with webbed feet and water-resistant coat." },
  { breeds: "otterhound", sub_breed: "", description: "Large British scent hound originally bred for otter hunting. Webbed feet and waterproof coat." },
  { breeds: "papillon", sub_breed: "", description: "Small spaniel breed with distinctive butterfly-like ears. Intelligent and athletic despite small size." },
  { breeds: "pekinese", sub_breed: "", description: "Ancient toy breed from China, bred to be companions to Chinese emperors. Flat-faced with flowing coat." },
  { breeds: "pembroke", sub_breed: "", description: "Welsh Corgi variety. Short-legged herding dog with fox-like face, often born with naturally short tail." },
  { breeds: "pinscher", sub_breed: "", description: "German breed group including several varieties. Originally bred for ratting and farm work." },
  { breeds: "pitbull", sub_breed: "", description: "Strong, muscular breed originally developed for bull-baiting. Loyal and affectionate family dogs." },
  { breeds: "pointer", sub_breed: "", description: "Sporting dog breed bred for pointing game birds. Athletic build and excellent hunting instincts." },
  { breeds: "pomeranian", sub_breed: "", description: "Small spitz breed with fluffy double coat. Originally larger sled dogs, bred down to toy size." },
  { breeds: "poodle", sub_breed: "", description: "Highly intelligent breed with curly, hypoallergenic coat. Originally bred as water retrievers." },
  { breeds: "pug", sub_breed: "", description: "Small breed with wrinkled face and curly tail. Originally bred to be companions to Chinese emperors." },
  { breeds: "pyrenees", sub_breed: "", description: "Large livestock guardian from the Pyrenees mountains. Independent and protective of their flock." },
  { breeds: "redbone", sub_breed: "", description: "American coonhound with red coat. Bred for hunting raccoons and other small game." },
  { breeds: "retriever", sub_breed: "", description: "Sporting dog group bred for retrieving waterfowl. Excellent swimmers with soft mouths." },
  { breeds: "ridgeback", sub_breed: "", description: "Large hound breed with distinctive ridge of hair along the back. Originally bred in Africa." },
  { breeds: "rottweiler", sub_breed: "", description: "Large working breed from Germany. Originally drove cattle to market and pulled carts." },
  { breeds: "saluki", sub_breed: "", description: "Ancient sighthound from Middle East. Known as royal dog of Egypt, bred for speed and endurance." },
  { breeds: "samoyed", sub_breed: "", description: "Spitz breed from Siberia with distinctive 'Sammy smile'. Originally bred for herding reindeer." },
  { breeds: "schipperke", sub_breed: "", description: "Small Belgian breed originally used as barge dogs. Known for their fox-like face and all-black coat." },
  { breeds: "schnauzer", sub_breed: "", description: "German breed group with distinctive bearded muzzle. Originally bred for ratting and farm work." },
  { breeds: "setter", sub_breed: "", description: "Sporting dog group bred for setting (crouching) when finding game birds. Long, feathered coat." },
  { breeds: "sheepdog", sub_breed: "", description: "Herding dog group bred for managing sheep. Intelligent and responsive to training." },
  { breeds: "shiba", sub_breed: "", description: "Ancient Japanese spitz breed. Independent and alert, originally bred for hunting small game." },
  { breeds: "shihtzu", sub_breed: "", description: "Toy breed from Tibet/China with long, flowing coat. Bred to be palace companions." },
  { breeds: "spaniel", sub_breed: "", description: "Sporting dog group originally bred for flushing game birds. Many varieties with different specialties." },
  { breeds: "springer", sub_breed: "", description: "Medium sporting dog bred for 'springing' (flushing) game birds. Athletic and energetic." },
  { breeds: "stbernard", sub_breed: "", description: "Giant breed famous for Alpine rescues. Gentle giants originally bred by Swiss monks." },
  { breeds: "terrier", sub_breed: "", description: "Dog group bred for hunting vermin. Tenacious and fearless despite often small size." },
  { breeds: "vizsla", sub_breed: "", description: "Hungarian sporting dog with golden rust coat. Bred for pointing and retrieving game birds." },
  { breeds: "weimaraner", sub_breed: "", description: "Large German sporting dog with distinctive gray coat. Originally bred for hunting large game." },
  { breeds: "whippet", sub_breed: "", description: "Medium sighthound breed. Gentle and quiet companions, capable of high-speed running." },
  { breeds: "wolfhound", sub_breed: "", description: "Giant sighthound breed originally bred for hunting wolves. Gentle giants with calm temperament." },

  // Sub-breeds - Afghan
  { breeds: "hound", sub_breed: "afghan", description: "Long-haired variety of Afghan hound. Elegant sighthound with flowing coat, bred for hunting in Afghanistan's mountains." },

  // Sub-breeds - Basset
  { breeds: "hound", sub_breed: "basset", description: "Short-legged scent hound with excellent tracking ability. Originally bred in France for hunting small game." },
  { breeds: "hound", sub_breed: "blood", description: "Large scent hound with exceptional tracking ability. Originally bred for tracking wounded game." },
  { breeds: "hound", sub_breed: "english", description: "Traditional English foxhound bred for fox hunting. Athletic build with excellent endurance." },
  { breeds: "hound", sub_breed: "ibizan", description: "Ancient sighthound from Ibiza. Lean and athletic, originally bred for hunting rabbits." },
  { breeds: "hound", sub_breed: "plott", description: "American coonhound breed developed in North Carolina. Known for hunting bears and wild boar." },
  { breeds: "hound", sub_breed: "walker", description: "American foxhound variety known for their speed and endurance in fox hunting." },

  // Sub-breeds - Mastiff
  { breeds: "mastiff", sub_breed: "bull", description: "English Bullmastiff - cross between Bulldog and Mastiff. Bred as estate guardian dogs." },
  { breeds: "mastiff", sub_breed: "english", description: "Ancient English breed, one of the largest dog breeds. Gentle giants with protective nature." },
  { breeds: "mastiff", sub_breed: "tibetan", description: "Ancient Tibetan breed used to guard monasteries. Independent and protective guardian." },

  // Sub-breeds - Mountain
  { breeds: "mountain", sub_breed: "bernese", description: "Large Swiss working dog with tricolor coat. Originally used for farm work and cart pulling." },
  { breeds: "mountain", sub_breed: "swiss", description: "Large Swiss breed used for draft work. Strong and sturdy working dog with calm temperament." },

  // Sub-breeds - Ovcharka
  { breeds: "ovcharka", sub_breed: "caucasian", description: "Large livestock guardian from Caucasus region. Fearless protector of flocks against predators." },

  // Sub-breeds - Pointer
  { breeds: "pointer", sub_breed: "german", description: "Versatile German hunting dog that points, tracks, and retrieves. Athletic and intelligent." },
  { breeds: "pointer", sub_breed: "germanlonghair", description: "Long-haired variety of German pointer. Versatile hunting dog with weather-resistant coat." },

  // Sub-breeds - Poodle
  { breeds: "poodle", sub_breed: "miniature", description: "Medium-sized variety of poodle. Intelligent and athletic, originally bred for water retrieving." },
  { breeds: "poodle", sub_breed: "standard", description: "Largest variety of poodle. Originally bred as water retriever, highly intelligent and trainable." },
  { breeds: "poodle", sub_breed: "toy", description: "Smallest variety of poodle. Miniature companion dog with all the intelligence of larger poodles." },

  // Sub-breeds - Retriever
  { breeds: "retriever", sub_breed: "chesapeake", description: "American retriever bred for waterfowl hunting in Chesapeake Bay. Excellent cold-water swimmer." },
  { breeds: "retriever", sub_breed: "curly", description: "Sporting dog with distinctive curly coat. Originally bred for retrieving waterfowl in harsh conditions." },
  { breeds: "retriever", sub_breed: "flatcoated", description: "British retriever with flat, dense coat. Originally bred for retrieving from land and water." },
  { breeds: "retriever", sub_breed: "golden", description: "Popular retriever breed with golden coat. Friendly, intelligent, and excellent family dogs." },
  { breeds: "retriever", sub_breed: "nova_scotia_duck_tolling", description: "Smallest retriever breed from Canada. Originally bred to lure and retrieve waterfowl." },

  // Sub-breeds - Schnauzer
  { breeds: "schnauzer", sub_breed: "giant", description: "Largest variety of schnauzer. Originally bred for driving cattle and later as guard dogs." },
  { breeds: "schnauzer", sub_breed: "miniature", description: "Smallest variety of schnauzer. Originally bred for ratting on farms, now popular companions." },

  // Sub-breeds - Setter
  { breeds: "setter", sub_breed: "english", description: "Elegant sporting dog with feathered coat. Bred for setting (pointing) game birds in England." },
  { breeds: "setter", sub_breed: "gordon", description: "Largest setter breed with black and tan coat. Originally bred in Scotland for bird hunting." },
  { breeds: "setter", sub_breed: "irish", description: "Red-coated setter from Ireland. Energetic and friendly sporting dog bred for bird hunting." },

  // Sub-breeds - Sheepdog
  { breeds: "sheepdog", sub_breed: "english", description: "Large herding dog with shaggy coat. Originally bred for herding sheep and cattle in England." },
  { breeds: "sheepdog", sub_breed: "shetland", description: "Small herding dog from Shetland Islands. Intelligent and agile, bred for herding sheep." },

  // Sub-breeds - Spaniel
  { breeds: "spaniel", sub_breed: "blenheim", description: "Color variety of Cavalier King Charles Spaniel. Chestnut and white toy spaniel bred as companions." },
  { breeds: "spaniel", sub_breed: "brittany", description: "Medium sporting dog originally from France. Athletic and energetic bird hunting dog." },
  { breeds: "spaniel", sub_breed: "cocker", description: "Smallest sporting spaniel. Originally bred for hunting woodcock, now popular family pets." },
  { breeds: "spaniel", sub_breed: "irish", description: "Sporting spaniel with distinctive red coat. Originally bred in Ireland for bird hunting." },
  { breeds: "spaniel", sub_breed: "japanese", description: "Small toy spaniel also known as Japanese Chin. Originally bred as palace companions in Japan." },
  { breeds: "spaniel", sub_breed: "sussex", description: "Low, long sporting spaniel with golden liver coat. Originally bred for thick cover hunting." },
  { breeds: "spaniel", sub_breed: "welsh", description: "Red and white sporting spaniel from Wales. Hardy working dog bred for hunting in difficult terrain." },

  // Sub-breeds - Springer
  { breeds: "springer", sub_breed: "english", description: "Medium sporting dog that 'springs' game birds. Athletic and energetic hunting companion." },

  // Sub-breeds - Terrier
  { breeds: "terrier", sub_breed: "airedale", description: "Largest terrier breed, known as 'King of Terriers'. Originally bred for hunting otters and badgers." },
  { breeds: "terrier", sub_breed: "american", description: "American terrier variety bred for farm work and companionship. Sturdy and versatile working dog." },
  { breeds: "terrier", sub_breed: "australian", description: "Small terrier from Australia. Originally bred for controlling vermin and as watchdogs." },
  { breeds: "terrier", sub_breed: "bedlington", description: "Lamb-like terrier with curly coat. Originally bred for hunting vermin in mines." },
  { breeds: "terrier", sub_breed: "border", description: "Small working terrier from Scottish borders. Originally bred for fox hunting and farm work." },
  { breeds: "terrier", sub_breed: "cairn", description: "Small Scottish terrier bred for hunting among cairns (rock piles). Hardy and fearless." },
  { breeds: "terrier", sub_breed: "dandie", description: "Small Scottish terrier with distinctive topknot. Originally bred for hunting otters and badgers." },
  { breeds: "terrier", sub_breed: "fox", description: "Terrier group bred specifically for fox hunting. Athletic and determined hunting dogs." },
  { breeds: "terrier", sub_breed: "irish", description: "Red-coated terrier from Ireland. Bold and spirited, originally bred for vermin control." },
  { breeds: "terrier", sub_breed: "kerryblue", description: "Irish terrier with distinctive blue-gray coat. Originally bred as all-purpose farm dog." },
  { breeds: "terrier", sub_breed: "lakeland", description: "Small terrier from Lake District of England. Originally bred for hunting foxes in rocky terrain." },
  { breeds: "terrier", sub_breed: "norfolk", description: "Small English terrier with drop ears. Originally bred for ratting and fox hunting." },
  { breeds: "terrier", sub_breed: "norwich", description: "Small English terrier with prick ears. Originally bred for ratting in Cambridge University." },
  { breeds: "terrier", sub_breed: "patterdale", description: "Small working terrier from Northern England. Bred for hunting foxes and other quarry underground." },
  { breeds: "terrier", sub_breed: "russell", description: "Small white terrier developed by Parson Jack Russell. Bred for fox hunting and farm work." },
  { breeds: "terrier", sub_breed: "scottish", description: "Small Scottish terrier with distinctive beard. Originally bred for hunting vermin on farms." },
  { breeds: "terrier", sub_breed: "sealyham", description: "Small Welsh terrier with white coat. Originally bred for hunting badgers, foxes, and otters." },
  { breeds: "terrier", sub_breed: "silky", description: "Small Australian terrier with silky coat. Originally bred as companion dogs from working terriers." },
  { breeds: "terrier", sub_breed: "tibetan", description: "Small Tibetan breed, technically not a true terrier. Originally bred as monastery watchdogs." },
  { breeds: "terrier", sub_breed: "toy", description: "Smallest terrier varieties bred primarily for companionship. Maintain terrier spirit in small packages." },
  { breeds: "terrier", sub_breed: "westhighland", description: "Small white Scottish terrier. Originally bred for hunting small game in the Scottish Highlands." },
  { breeds: "terrier", sub_breed: "wheaten", description: "Irish terrier with soft, wheaten-colored coat. Originally bred as all-purpose farm dog." },
  { breeds: "terrier", sub_breed: "yorkshire", description: "Tiny terrier with silky coat. Originally bred for catching rats in textile mills." },

  // Sub-breeds - Wolfhound
  { breeds: "wolfhound", sub_breed: "irish", description: "Giant sighthound from Ireland. Originally bred for hunting wolves, now gentle giant companions." }
];

const populateDescriptions = async () => {
  let connection;
  try {
    connection = await createConnection();
    console.log("Connected to database");

    // First, let's check if the table exists and has the correct structure
    const [tables] = await connection.execute(`
      SELECT COLUMN_NAME, DATA_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'jack' AND TABLE_NAME = 'dogs_description'
    `);
    
    console.log("Table structure:", tables);

    for (const breed of breedDescriptions) {
      try {
        // Check if this exact combination already exists
        const [existing] = await connection.execute(
          'SELECT COUNT(*) as count FROM dogs_description WHERE LOWER(breeds) = LOWER(?) AND LOWER(COALESCE(sub_breed, "")) = LOWER(?)',
          [breed.breeds, breed.sub_breed || ""]
        );

        if (existing[0].count === 0) {
          // Insert new record
          await connection.execute(
            'INSERT INTO dogs_description (breeds, sub_breed, description) VALUES (?, ?, ?)',
            [breed.breeds, breed.sub_breed || null, breed.description]
          );
          console.log(`✓ Added: ${breed.breeds}${breed.sub_breed ? ` (${breed.sub_breed})` : ''}`);
        } else {
          console.log(`- Skipped (exists): ${breed.breeds}${breed.sub_breed ? ` (${breed.sub_breed})` : ''}`);
        }
      } catch (error) {
        console.error(`✗ Error inserting ${breed.breeds}${breed.sub_breed ? ` (${breed.sub_breed})` : ''}:`, error.message);
      }
    }

    // Display final count
    const [count] = await connection.execute('SELECT COUNT(*) as total FROM dogs_description');
    console.log(`\nTotal breed descriptions in database: ${count[0].total}`);

    // Show some sample sub-breeds
    const [samples] = await connection.execute(`
      SELECT breeds, sub_breed, LEFT(description, 50) as description_preview 
      FROM dogs_description 
      WHERE sub_breed IS NOT NULL AND sub_breed != "" 
      ORDER BY breeds, sub_breed 
      LIMIT 10
    `);
    
    console.log("\nSample sub-breeds added:");
    samples.forEach(row => {
      console.log(`- ${row.breeds} (${row.sub_breed}): ${row.description_preview}...`);
    });

  } catch (error) {
    console.error("Error:", error);
  } finally {
    if (connection) {
      await connection.end();
      console.log("Database connection closed");
    }
  }
};

populateDescriptions();