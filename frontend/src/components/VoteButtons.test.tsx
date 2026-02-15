import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VoteButtons } from "./VoteButtons";

describe("VoteButtons", () => {
  it("calls handlers when clicking", async () => {
    const user = userEvent.setup();
    const onUpvote = jest.fn();
    const onDownvote = jest.fn();

    render(<VoteButtons score={10} viewerVote={0} onUpvote={onUpvote} onDownvote={onDownvote} />);

    await user.click(screen.getByLabelText("Upvote"));
    await user.click(screen.getByLabelText("Downvote"));

    expect(onUpvote).toHaveBeenCalledTimes(1);
    expect(onDownvote).toHaveBeenCalledTimes(1);
  });
});


