// Wait until the whole page has loaded before we start drawing anything
window.onload = () => {

  // Size of the chart in pixels, and the empty space around it.
  // The extra space on the right is for the legend.
  const chartWidth = 900;
  const chartHeight = 550;
  const margin = { top: 20, right: 120, bottom: 50, left: 60 };

  // Create the SVG element that the whole chart will be drawn into
  const svg = d3.select("#chart")
    .append("svg")
    .attr("width", chartWidth)
    .attr("height", chartHeight);

  // Load the cars data. Everything that needs the data goes inside .then()
  d3.csv("cars.csv").then(allCars => {

    // The CSV gives us every value as text, so we turn the numbers we need
    // into real numbers. We also throw away broken rows, for example
    // missing values or the car with an impossible 1000 MPG.
    const cars = allCars.filter(car => {
      car.horsepower = Number(car["Horsepower(HP)"]);
      car.cityMpg = Number(car["City Miles Per Gallon"]);
      return car.horsepower > 0 && car.cityMpg > 0 && car.cityMpg < 100;
    });

    // The x scale turns a horsepower value into a horizontal pixel position
    const maxHorsepower = d3.max(cars, car => car.horsepower);
    const xScale = d3.scaleLinear()
      .domain([0, maxHorsepower])
      .range([margin.left, chartWidth - margin.right])
      .nice();

    // The y scale turns an MPG value into a vertical pixel position.
    // The range is flipped because SVG counts y from the top down.
    const maxMpg = d3.max(cars, car => car.cityMpg);
    const yScale = d3.scaleLinear()
      .domain([0, maxMpg])
      .range([chartHeight - margin.bottom, margin.top])
      .nice();

    // Every car type gets its own color and its own shape
    const carTypes = ["Sedan", "SUV", "Sports Car", "Wagon", "Minivan"];
    const typeColor = d3.scaleOrdinal()
      .domain(carTypes)
      .range(d3.schemeCategory10);
    const typeShape = d3.scaleOrdinal()
      .domain(carTypes)
      .range(d3.symbols);

    // Small helper that draws the shape for a car type at a given size
    function drawShape(carType, size) {
      return d3.symbol().type(typeShape(carType)).size(size)();
    }

    // Draw the x axis along the bottom of the chart
    svg.append("g")
      .attr("transform", "translate(0," + (chartHeight - margin.bottom) + ")")
      .call(d3.axisBottom(xScale));

    // Draw the y axis along the left side of the chart
    svg.append("g")
      .attr("transform", "translate(" + margin.left + ",0)")
      .call(d3.axisLeft(yScale));

    // Label for the x axis, centered under the axis
    svg.append("text")
      .attr("x", (margin.left + chartWidth - margin.right) / 2)
      .attr("y", chartHeight - 10)
      .attr("text-anchor", "middle")
      .text("Horsepower");

    // Label for the y axis. We rotate it so it reads from bottom to top,
    // which is why the x and y values look swapped here.
    svg.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -(chartHeight - margin.bottom + margin.top) / 2)
      .attr("y", 18)
      .attr("text-anchor", "middle")
      .text("City Miles per Gallon");

    // Draw one point for every car. Each point is placed by its horsepower
    // and MPG, and gets the color and shape of its car type.
    const points = svg.append("g")
      .selectAll("path")
      .data(cars)
      .enter()
      .append("path")
      .attr("class", "point")
      .attr("transform", car => "translate(" + xScale(car.horsepower) + "," + yScale(car.cityMpg) + ")")
      .attr("d", car => drawShape(car.Type, 100))
      .attr("fill", "none")
      .attr("stroke", car => typeColor(car.Type));

    // When a point is clicked unselect every point, highlight the clicked
    // one, bring it to the front so it isn't hidden, and show its details
    points.on("click", function (clickedCar) {
      points.classed("selected", false);
      d3.select(this).classed("selected", true).raise();
      showCarDetails(clickedCar);
    });

    // Draw the legend in the empty space to the right of the chart
    const legend = svg.append("g")
      .attr("transform", "translate(" + (chartWidth - margin.right + 20) + "," + margin.top + ")");

    legend.append("text")
      .attr("font-weight", "bold")
      .text("Type");

    // One legend row per car type: its shape, then its name
    carTypes.forEach((carType, index) => {
      const legendRow = legend.append("g")
        .attr("transform", "translate(0," + (20 + index * 20) + ")");

      legendRow.append("path")
        .attr("d", drawShape(carType, 60))
        .attr("fill", "none")
        .attr("stroke", typeColor(carType));

      legendRow.append("text")
        .attr("x", 12)
        .attr("y", 4)
        .text(carType);
    });
  });

  // Fill the details table with six attributes of the selected car.
  // The old table content is cleared first, then one row is added per attribute.
  function showCarDetails(car) {
    const attributes = [
      "Name",
      "Type",
      "Retail Price",
      "Horsepower(HP)",
      "City Miles Per Gallon",
      "Engine Size (l)"
    ];

    const table = d3.select("#details");
    table.html("");

    attributes.forEach(attribute => {
      const tableRow = table.append("tr");
      tableRow.append("th").text(attribute);
      tableRow.append("td").text(car[attribute]);
    });
  }
};
