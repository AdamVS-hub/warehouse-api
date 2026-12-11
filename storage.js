const fs = require('fs').promises;
const path = require('path');

const dataFolder = path.join(__dirname, 'data');

async function readData(dataFile) {
  const filePath = path.join(dataFolder, dataFile + '.json');

  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }

    throw error;
  }
}

async function writeData(dataFile, data) {
  const filePath = path.join(dataFolder, dataFile + '.json');

  await fs.mkdir(dataFolder, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = { readData, writeData };
