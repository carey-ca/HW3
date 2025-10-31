// Load the data
const socialMedia = d3.csv("socialMedia.csv");

// Once the data is loaded, proceed with plotting
socialMedia.then(function(data) {
    // Convert string values to numbers
    data.forEach(function(d) {
        d.Likes = +d.Likes;
    });

    // Define the dimensions and margins for the SVG
    let 
    width = 600,
    height = 400;

    let margin = {
     top:50,
     bottom:50,
     left:50,
     right:50
  }

    // Create the SVG container inside the #boxplot div so it appears under the box-plot header
    let svg = d3.select("#boxplot")
        .append("svg")
        .attr("width", width)
        .attr("height", height);

    // Set up scales for x and y axes
    // You can use the range 0 to 1000 for the number of Likes, or if you want, you can use
    // d3.min(data, d => d.Likes) to achieve the min value and 
    // d3.max(data, d => d.Likes) to achieve the max value
    // For the domain of the xscale, you can list all three age groups or use
    // [...new Set(data.map(d => d.AgeGroup))] to achieve a unique list of the age group
    const yScale = d3.scaleLinear()
        .domain([d3.min(data, d => d.Likes), d3.max(data, d => d.Likes)])
        .range([height - margin.bottom, margin.top]);

    const xScale = d3.scaleBand()
        .domain([...new Set(data.map(d => d.AgeGroup))])
        .range([margin.left, width - margin.right])

    // Add scales     
    let xAxis = svg.append("g")
        .call(d3.axisBottom().scale(xScale))
        .attr("transform", `translate(0, ${height - margin.bottom})`)

    let yAxis = svg.append("g")
        .call(d3.axisLeft().scale(yScale))
        .attr("transform", `translate(${margin.left}, 0)`)

    // Add x-axis label
    xAxis.append("text")
        .attr("x", width / 2)
        .attr("y", margin.bottom - 10)
        .attr("text-anchor", "middle")
        .text("Age Group");

    // Add y-axis label
    yAxis.append("text")
        .attr("x", -height / 2)
        .attr("y", margin.left - 40)
        .attr("text-anchor", "middle")
        .attr("transform", "rotate(-90)")
        .text("Number of Likes");

    const rollupFunction = function(groupData) {
        const values = groupData.map(d => d.Likes).sort(d3.ascending);
        const min = d3.min(values); 
        const q1 = d3.quantile(values, 0.25);
        const median = d3.median(values);
        const q3 = d3.quantile(values, 0.75);
        return {min, q1, median, q3};
    };

    // Group data by AgeGroup and compute like quantiles (min, Q1, median, Q3)
    const quantilesByGroups = d3.rollup(data, rollupFunction, d => d.AgeGroup);

    // for each age group, determine where on the chart (the x positions and width of the box) each box should be drawn
    quantilesByGroups.forEach((quantiles, AgeGroup) => {
        const x = xScale(AgeGroup);
        const boxWidth = xScale.bandwidth() - 10; // leave some space between boxes

        // Draw vertical line
        svg.append("line")
            .attr("x1", x + boxWidth / 2 + 5)
            .attr("x2", x + boxWidth / 2 + 5)
            .attr("y1", yScale(quantiles.min))
            .attr("y2", yScale(quantiles.q1))
            .attr("stroke", "black");

        svg.append("line")
            .attr("x1", x + boxWidth / 2 + 5)
            .attr("x2", x + boxWidth / 2 + 5)
            .attr("y1", yScale(quantiles.q3))
            .attr("y2", yScale(quantiles.max))
            .attr("stroke", "black");

        // Draw box
        svg.append("rect")
            .attr("x", x + 5)
            .attr("y", yScale(quantiles.q3))
            .attr("width", boxWidth)
            .attr("height", yScale(quantiles.q1) - yScale(quantiles.q3))
            .attr("fill", "lightgray");

        // Draw median line
        svg.append("line")
            .attr("x1", x + 5)
            .attr("x2", x + boxWidth + 5)
            .attr("y1", yScale(quantiles.median))
            .attr("y2", yScale(quantiles.median))
            .attr("stroke", "black");

    });
});



// Prepare you data and load the data again. 
// This data should contains three columns, platform, post type and average number of likes. 
const socialMediaAvg = d3.csv("socialMediaAvg.csv");

socialMediaAvg.then(function(data) {
    // Convert string values to numbers
    data.forEach(function(d) {
        d.AvgLikes = +d.AvgLikes;
    });

    // Define the dimensions and margins for the SVG
     let 
    width = 600,
    height = 400;

    let margin = {
     top:50,
     bottom:50,
     left:50,
     right:50
  };

    // Create the SVG container
    const svg = d3
      .select("#barplot")
      .append("svg")
        .attr("width", width)
        .attr("height", height);

    // Define four scales
    // Scale x0 is for the platform, which divide the whole scale into 4 parts
    // Scale x1 is for the post type, which divide each bandwidth of the previous x0 scale into three part for each post type
    // Recommend to add more spaces for the y scale for the legend
    // Also need a color scale for the post type

    const x0 = d3.scaleBand()
        .domain([...new Set(data.map(d => d.Platform))])
        .range([margin.left, width - margin.right])
        .padding(0.1);
      
    const x1 = d3.scaleBand()
        .domain([...new Set(data.map(d => d.PostType))])
        .range([0, x0.bandwidth()])
        .padding(0.1);
      
    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.AvgLikes)])
      .range([height - margin.bottom, margin.top]);

      const color = d3.scaleOrdinal()
      .domain([...new Set(data.map(d => d.PostType))])
      .range(["#1f77b4", "#ff7f0e", "#2ca02c"]);  
         
    // Add scales x0 and y     
    const xAxis = svg.append("g")
      .call(d3.axisBottom(x0))
      .attr("transform", `translate(0, ${height - margin.bottom})`);

    // Add x-axis label
    xAxis.append("text")
      .attr("x",  (width - margin.left - margin.right) / 2 + margin.left)
      .attr("y", 40)
      .attr("fill", "black")
      .attr("text-anchor", "middle")
      .text("Platform");

    // Add y-axis label
    const yAxis = svg.append("g")
      .call(d3.axisLeft(y))
      .attr('transform', `translate(${margin.left},0)`);

    yAxis.append("text")
      .attr("x", margin.left + 15)
      .attr("y", margin.top - 20)
      .attr("fill", "black")
      .attr("transform", "rotate(-90)")
      .text("Average Likes");

  // Group container for bars
     const barGroups = svg.selectAll("bar")
      .data(data)
      .enter()
      .append("g")
      .attr("transform", d => `translate(${x0(d.Platform)},0)`);

  // Draw bars
    barGroups.append("rect")
      .attr("x", d => x1(d.PostType))
      .attr("y", d => y(d.AvgLikes))
      .attr("width", x1.bandwidth())
      .attr("height", d => y(0) - y(d.AvgLikes))
      .attr("fill", d => color(d.PostType));


    // Add the legend
    const legend = svg.append("g")
      .attr("transform", `translate(${width - 60}, ${margin.top})`);

    const types = [...new Set(data.map(d => d.PostType))];
 
    types.forEach((type, i) => {

    // Already have the text information for the legend. 
    // Now add a small square/rect bar next to the text with different color.
      legend.append("text")
          .attr("x", 20)
          .attr("y", i * 20 + 12)
          .text(type)
          .attr("alignment-baseline", "middle");
    legend.append("rect")
        .attr("x", 0)
        .attr("y", i * 20)
        .attr("width", 14)
        .attr("height", 14)
        .attr("fill", color(type));
  });
});

// Prepare you data and load the data again. 
// This data should contains two columns, date (3/1-3/7) and average number of likes. 

const socialMediaTime = d3.csv("socialMediaTime.csv");

socialMediaTime.then(function(data) {
    // Convert string values to numbers
    data.forEach(function(d) {
        d.AvgLikes = +d.AvgLikes;
    });

    // Define the dimensions and margins for the SVG
     let 
    width = 600,
    height = 400;

    let margin = {
     top:50,
     bottom:50,
     left:50,
     right:50
  };

    // Create the SVG container
    const svg = d3.select("#lineplot")
      .append("svg")
      .attr("width", width)
      .attr("height", height);

    // Set up scales for x and y axes  
    const xScale = d3.scaleBand()
      .domain(data.map(d => d.Date))
      .range([margin.left, width - margin.right]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.AvgLikes)])
      .range([height - margin.bottom, margin.top]);


    // Draw the axis, you can rotate the text in the x-axis here
    const xAxis = svg.append("g")
      .attr("transform", `translate(0, ${height - margin.bottom})`)
      .call(d3.axisBottom().scale(xScale))
        .selectAll("text")
            .attr("transform", "rotate(-45)")
            .style("text-anchor", "end");

    // Add x-axis label
    svg.append("text")
      .attr('x', width/2)
      .attr('y', height - 15)
      .attr("fill", "black")
      .attr("text-anchor", "middle")
      .text("Date");

    // Add y-axis label
    svg.append("text")
       .attr('x', 0 - height/2)
       .attr('y', 25)
      .attr("fill", "black")
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(-90)")
      .text("Average Likes");

    // Draw the line and path. Remember to use curveNatural. 
    const line = d3.line()
      .x(d => xScale(d.Date) + xScale.bandwidth() / 2)
      .y(d => yScale(d.AvgLikes))
      .curve(d3.curveNatural);

    svg.append("path")
      .datum(data)
      .attr("d", line)
      .attr("fill", "none")
      .attr("stroke", "blue")
      .attr("stroke-width", 3);
});
