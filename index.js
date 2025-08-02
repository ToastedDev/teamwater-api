Bun.serve({
  routes: {
    "/": async () => {
      const res = await fetch("https://api.tiltify.com/", {
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          operationName: "FactById",
          variables: {
            id: "0478358a-c4ff-4ab0-9cc7-5f0b328df9dc",
          },
          query: `query FactById($id: ID!) {
            fact(id: $id) {
              totalAmountRaised {
                value
              }
            }
          }`,
        }),
        method: "POST",
      });
      const data = await res.json();
      const raised = parseFloat(data.data.fact.totalAmountRaised.value);
      return Response.json(
        {
          raised,
        },
        {
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    },
    "/top": async (req) => {
      const url = new URL(req.url);
      const limit = parseInt(url.searchParams.get("limit") ?? 10);
      if (isNaN(limit) || limit < 1) {
        return Response.json(
          {
            error: "limit must be a number greater than 0",
          },
          {
            status: 400,
            headers: {
              "Access-Control-Allow-Origin": "*",
            },
          }
        );
      }

      const res = await fetch("https://api.tiltify.com/", {
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          operationName: "get_fact_donor_leaderboard",
          variables: {
            id: "0478358a-c4ff-4ab0-9cc7-5f0b328df9dc",
            limit,
          },
          query: `query get_fact_donor_leaderboard($id: ID!, $limit: Int) {
            fact(id: $id) {
              id
              donorLeaderboard(range: "default") {
                id
                ...DefaultTemplateFactLeaderboardsAmount
                __typename
              }
              __typename
            }
          }

          fragment DefaultTemplateFactLeaderboardsAmount on Leaderboard {
            id
            entries(first: $limit) {
              edges {
                node {
                  id
                  name
                  latestComment
                  amount {
                    value
                  }
                }
              }
            }
          }`,
        }),
        method: "POST",
      });
      const data = await res.json();
      return Response.json(
        data.data.fact.donorLeaderboard.entries.edges.map((edge) => ({
          id: edge.node.id,
          name: edge.node.name,
          comment: edge.node.latestComment,
          amount: parseFloat(edge.node.amount.value),
        })),
        {
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    },
    "/recent": async (req) => {
      const url = new URL(req.url);
      const limit = parseInt(url.searchParams.get("limit") ?? 10);
      if (isNaN(limit) || limit < 1) {
        return Response.json(
          {
            error: "limit must be a number greater than 0",
          },
          {
            status: 400,
            headers: {
              "Access-Control-Allow-Origin": "*",
            },
          }
        );
      }

      const res = await fetch("https://api.tiltify.com/", {
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          operationName: "get_latest_fact_donations_",
          variables: {
            id: "0478358a-c4ff-4ab0-9cc7-5f0b328df9dc",
            limit,
          },
          query: `query get_latest_fact_donations_($id: ID!, $limit: Int) {
            fact(id: $id) {
              donations(first: $limit) {
                edges {
                  node {
                    id
                    donorName
                    donorComment
                    amount {
                      value
                    }
                    completedAt
                  }
                }
              }
            }
          }`,
        }),
        method: "POST",
      });
      const data = await res.json();
      return Response.json(
        data.data.fact.donations.edges.map((edge) => ({
          id: edge.node.id,
          name: edge.node.donorName,
          comment: edge.node.donorComment,
          amount: parseFloat(edge.node.amount.value),
          timestamp: edge.node.completedAt,
        })),
        {
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    },
  },
  port: 5723,
});
