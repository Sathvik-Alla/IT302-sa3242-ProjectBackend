/**
 * Name: Sathvik Alla
 * Date: October 2, 2026
 * Course: IT-302-001
 * Assignment: Phase 2 Read MongoDB Data using Node.js Assignment
 * Email: sa3242@njit.edu
 */

import { ObjectId } from "mongodb";
let starWars;

export default class StarWarsDAO {
  static async injectDB(conn) {
    if (starWars) {
      return;
    }
    try {
      starWars = await conn
        .db(process.env.STARWARS_NS)
        .collection("star_wars_sa3242");
    } catch (e) {
      console.error(
        `Unable to establish a collection handle in StarWarsDAO: ${e}`
      );
    }
  }

  static async getStarWars({
    filters = null,
    page = 0,
    itemsPerPage = 20,
  } = {}) {
    let query = {};

    if (filters) {
      const search = filters.name || filters.title;

      if (search) {
        const escapedSearch = search.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        );

        query.$or = [
          { name: { $regex: escapedSearch, $options: "i" } },
          { title: { $regex: escapedSearch, $options: "i" } }
        ];
      }

      if (filters.category === "planets") {
        query.rotation_period = { $exists: true };
      } else if (filters.category === "characters") {
        query.birth_year = { $exists: true };
      } else if (filters.category === "starships") {
        query.starship_class = { $exists: true };
      } else if (filters.category === "movies") {
        query.episode_id = { $exists: true };
      }
    }

    let cursor;
    try {
      cursor = await starWars.find(query);
    } catch (e) {
      console.error(`Unable to issue find command, ${e}`);
      return { starWarsList: [], totalNumStarWars: 0 };
    }

    const displayCursor = cursor
      .sort({ _id: 1 })
      .skip(itemsPerPage * page)
      .limit(itemsPerPage);

    try {
      const starWarsList = await displayCursor.toArray();
      const totalNumStarWars = await starWars.countDocuments(query);

      return { starWarsList, totalNumStarWars };
    } catch (e) {
      console.error(
        `Unable to convert cursor to array or count documents, ${e}`
      );
      return { starWarsList: [], totalNumStarWars: 0 };
    }
  }
  static async getStarWarsById(id) {
  try {
    return await starWars.findOne({
      _id: new ObjectId(id)
    });
  } catch (e) {
    console.error(`Unable to retrieve Star Wars record: ${e}`);
    throw e;
  }
}
}